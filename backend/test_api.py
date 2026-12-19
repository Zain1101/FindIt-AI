"""Run: python -m unittest -v test_api (uses temporary local storage, no API keys)."""
import io
import os
import tempfile
import unittest
from datetime import date
from unittest.mock import patch

from fastapi.testclient import TestClient
from PIL import Image
import main
import database
import config
from storage import SQLiteStore

class APIFlow(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.store = patch.object(
            database,
            "store",
            SQLiteStore(self.tmp.name + "/test.sqlite3")
        )
        self.store.start()
        self.env = patch.multiple(
            config,
            GROQ_API_KEY="",
            USE_EMBEDDINGS=False
        )
        self.client=TestClient(main.app)
        self.a=self.register("Alice","alice@example.test")
        self.b=self.register("Bob","bob@example.test")
        self.data={"title":"Black water bottle","description":"Black insulated bottle with a metal lid","type":"found","category":"Bottles & drinkware","location":"Library","event_date":date.today().isoformat(),"contact":"alice@example.test"}
    def tearDown(self):
        self.env.stop(); self.store.stop(); self.tmp.cleanup()
    def register(self,name,email):
        res=self.client.post("/auth/register",json={"name":name,"email":email,"password":"testing-password-123"})
        self.assertEqual(res.status_code,201,res.text)
        return {"Authorization":"Bearer "+res.json()["access_token"]}
    def report(self,**changes):
        response=self.client.post("/reports",data=self.data|changes,headers=self.a)
        self.assertEqual(response.status_code,201,response.text)
        return response.json()
    def test_auth(self):
        self.assertEqual(self.client.get("/auth/me",headers=self.a).status_code,200)
        self.assertEqual(self.client.get("/auth/me").status_code,401)
        self.assertEqual(self.client.post("/auth/login",json={"email":"alice@example.test","password":"wrong"}).status_code,401)
        self.assertEqual(self.client.post("/auth/login",json={"email":"alice@example.test","password":"testing-password-123"}).status_code,200)
        self.assertEqual(self.client.post("/auth/register",json={"name":"Alice","email":"alice@example.test","password":"testing-password-123"}).status_code,409)
    def test_crud_and_ownership(self):
        self.assertEqual(self.client.post("/reports",data=self.data).status_code,401)
        r=self.report(); path="/reports/"+r["id"]
        self.assertEqual(len(self.client.get("/reports").json()),1)
        self.assertEqual(len(self.client.get("/reports/mine",headers=self.b).json()),0)
        self.assertEqual(self.client.put(path,headers=self.b,data=self.data).status_code,403)
        self.assertEqual(self.client.delete(path,headers=self.b).status_code,403)
        updated=self.client.put(path,headers=self.a,data=self.data|{"location":"Cafeteria"})
        self.assertEqual(updated.json()["location"],"Cafeteria")
        self.assertEqual(self.client.patch(path+"/status",json={"status":"resolved"},headers=self.a).status_code,200)
        self.assertEqual(self.client.get("/reports").json(),[])
        self.assertEqual(self.client.delete(path,headers=self.a).status_code,204)
        self.assertEqual(self.client.get(path).status_code,404)
    def test_image(self):
        b=io.BytesIO();Image.new("RGB",(20,20),"black").save(b,"PNG")
        res=self.client.post("/reports",headers=self.a,data=self.data,files={"image":("bottle.png",b.getvalue(),"image/png")})
        self.assertEqual(res.status_code,201,res.text)
        self.assertNotIn("image_data",res.json())
        image=self.client.get(res.json()["image_url"])
        self.assertEqual(image.headers["content-type"],"image/jpeg")
        self.assertEqual(self.client.post("/reports",headers=self.a,data=self.data,files={"image":("bad.png",b"garbage","image/png")}).status_code,400)
    def test_chat(self):
        match=self.report()
        self.report(title="Red water bottle",description="Red metal bottle")
        lost=self.report(type="lost")
        result=self.client.post("/chat",json={"message":"Hi I lost my black water bottle. Did anyone find it?"}).json()
        self.assertEqual([r["id"] for r in result["matches"]],[match["id"]])
        result=self.client.post("/chat",json={"message":"I found a black bottle. Who lost it?"}).json()
        self.assertEqual([r["id"] for r in result["matches"]],[lost["id"]])
        self.assertEqual(self.client.post("/chat",json={"message":"I lost a laptop"}).json()["matches"],[])
        self.client.patch("/reports/"+match["id"]+"/status",headers=self.a,json={"status":"resolved"})
        self.assertEqual(self.client.post("/chat",json={"message":"I lost a black bottle"}).json()["matches"],[])

if __name__=="__main__": unittest.main()
