"""Optional explicitly synthetic reports for demonstration. Start the backend first."""
import secrets
from datetime import date
import httpx
BASE="http://localhost:8000"
email="demo-"+secrets.token_hex(3)+"@example.test"
password=secrets.token_urlsafe(12)
with httpx.Client(base_url=BASE,timeout=20,trust_env=False) as client:
    r=client.post("/auth/register",json={"name":"Demo Reporter","email":email,"password":password})
    r.raise_for_status()
    headers={"Authorization":"Bearer "+r.json()["access_token"]}
    samples=[
       ("found","Black water bottle","Bottles & drinkware","University library","Black stainless steel bottle with a silver cap. Sample report."),
       ("lost","Blue backpack","Bags","Main cafeteria","Navy blue backpack with two zippers. Sample report."),
       ("found","Set of keys","Keys","Engineering block","Three silver keys on a small ring. Sample report."),
       ("lost","Brown leather wallet","Wallets","Computer lab","Brown wallet with a stitched edge. Sample report."),
       ("found","Wireless headphones","Electronics","Auditorium","White wireless headphones in a small case. Sample report."),
       ("lost","Student ID card","Documents","Main entrance","Student card in a transparent holder. Sample report; no real ID."),
    ]
    for t,title,category,location,description in samples:
        r=client.post("/reports",headers=headers,data={"type":t,"title":title,"category":category,"location":location,"description":description,"event_date":date.today().isoformat(),"contact":"demo@example.test (sample only)"})
        r.raise_for_status()
print("Created six synthetic demo reports. Sign in to manage/delete them:")
print("Email:",email)
print("Password:",password)
