"""Seeds the database with 35+ representative multilingual grievances.
"""

from datetime import datetime, timedelta, timezone
from backend.nlp_engine import nlp_engine
from backend.database import db

SEED_COMPLAINTS = [
    # 1. Hindi - P1 Critical Open Manhole
    {
        "name": "Rajesh Kumar Sharma",
        "phone": "+91-9811234567",
        "email": "rajesh.sharma@example.com",
        "text": "वार्ड 14, रोहिणी सेक्टर 3, दिल्ली में मुख्य सड़क पर एक बहुत बड़ा खुला मैनहोल है। कल रात एक बच्चा गिरते गिरते बचा। तुरंत ठीक करवाएं जान का खतरा है।",
        "status": "In Progress",
        "hours_ago": 3
    },
    # 2. Tamil - P1 Contaminated Tap Water
    {
        "name": "Karthik Subramanian",
        "phone": "+91-9444123890",
        "email": "karthik.sub@example.com",
        "text": "எங்கள் பகுதியில் குடிநீர் குழாய் உடைந்து கழிவுநீர் கலந்த அசுத்தமான குடிநீர் வருகிறது. பலர் வாந்தி பேதியால் பாதிக்கப்பட்டுள்ளனர். சென்னை 600028 உடனடி நடவடிக்கை தேவை.",
        "status": "In Progress",
        "hours_ago": 5
    },
    # 3. Hinglish - P1 Live Wire Sparking
    {
        "name": "Pooja Malhotra",
        "phone": "+91-9876543210",
        "email": "pooja.m@example.com",
        "text": "Shakti Nagar sector 9 near metro station transformer me blast hua aur live high tension wire raste par latak raha hai sparks nikal rahe hain, bache school jaate hain jaldi supply kato!",
        "status": "Field Inspection Scheduled",
        "hours_ago": 1
    },
    # 4. English - P2 Road Potholes
    {
        "name": "Arun Venkat",
        "phone": "+91-9845012345",
        "email": "arun.v@example.com",
        "text": "Massive potholes on 4th Main Road, Indiranagar, Bengaluru 560038 causing severe traffic jams and multiple motorbike accidents over past 2 weeks.",
        "status": "In Progress",
        "hours_ago": 28
    },
    # 5. Marathi - P1 Collapsed Bridge Joint
    {
        "name": "Suresh Balkrishna Patil",
        "phone": "+91-9822019283",
        "email": "suresh.patil@example.com",
        "text": "पुणे - नाशिक महामार्गावर चाकण जवळ जुन्या पुलाच्या जोडणीत मोठी भेग पडली आहे. अवजड वाहनांमुळे पूल खचण्याची भीती आहे. तातडीने दुरुस्ती करा.",
        "status": "Field Inspection Scheduled",
        "hours_ago": 4
    },
    # 6. Bengali - P1 Hospital Doctor Absent & Oxygen Issue
    {
        "name": "Debashis Banerjee",
        "phone": "+91-9830112233",
        "email": "debashis.b@example.com",
        "text": "কলকাতা এমআর বাঙ্গুর হাসপাতালের জরুরি বিভাগে ডাক্তার নেই, অক্সিজেন সিলিন্ডার খালি, বহু রোগী বিনা চিকিৎসায় মৃত্যুর ঝুঁকিতে রয়েছেন। অবিলম্বে হস্তক্ষেপ করুন।",
        "status": "In Progress",
        "hours_ago": 2
    },
    # 7. Telugu - P2 Water Pipeline Burst
    {
        "name": "Venkateshwarlu Rao",
        "phone": "+91-9848011223",
        "email": "venkat.rao@example.com",
        "text": "హైదరాబాద్ కూకట్‌పల్లి హౌసింగ్ బోర్డ్ కాలనీలో మంచినీటి పైప్‌లైన్ పగిలిపోయి లక్షల లీటర్ల నీరు వృధాగా రోడ్డుపై పోతోంది, మూడు రోజులుగా నీటి సరఫరా నిలిచిపోయింది.",
        "status": "In Progress",
        "hours_ago": 20
    },
    # 8. Hindi - P1 Domestic Violence Emergency
    {
        "name": "Sunita Devi (Neighbor)",
        "phone": "+91-9711889900",
        "email": "sunita.neighbor@example.com",
        "text": "गली नंबर 4, मयूर विहार फेज 1 में एक महिला को कमरे में बंद करके ससुराल वाले बुरी तरह पीट रहे हैं, जान का गंभीर खतरा है तुरंत महिला सुरक्षा टीम और पुलिस भेजें।",
        "status": "In Progress",
        "hours_ago": 1
    },
    # 9. English - P1 Extortion Mafia Violence
    {
        "name": "Gaurav Agarwal (Vyapar Mandal)",
        "phone": "+91-9910023456",
        "email": "gaurav.market@example.com",
        "text": "Armed extortion gang threatening shopkeepers with iron rods and demanding protection money in Chandni Chowk main market Delhi 110006. Local beat police not registering FIR.",
        "status": "Field Inspection Scheduled",
        "hours_ago": 6
    },
    # 10. Hindi - P1 Child Labor in Hazardous Furnace
    {
        "name": "Anil Saxena (Social Worker)",
        "phone": "+91-9829012345",
        "email": "anil.saxena@example.com",
        "text": "कानपुर देहात के पास ईंट भट्ठे पर 8 से 12 वर्ष के छोटे बच्चों से जबरन बंधुआ मजदूरी करवाई जा रही है, बहुत जहरीली गैस और भारी ईंटें उठवाई जा रही हैं। रेस्क्यू आवश्यक है।",
        "status": "In Progress",
        "hours_ago": 12
    },
    # 11. Hinglish - P2 Garbage Dump Uncollected
    {
        "name": "Vikas Choudhary",
        "phone": "+91-9810192837",
        "email": "vikas.c@example.com",
        "text": "Sector 15 Noida main market ke samne kachre ka pahad ban gaya hai, pichle 12 din se municipal truck nahi aaya, bhayanak smell aa rahi hai aur dengue fail raha hai.",
        "status": "In Progress",
        "hours_ago": 48
    },
    # 12. English - P2 Encroachment of Public Park
    {
        "name": "Col. R. K. Nayyar (Retd)",
        "phone": "+91-9818812345",
        "email": "col.nayyar@example.com",
        "text": "Land mafia constructing illegal commercial shops inside public children park in Sector 48 Gurugram 122001. Local patwari taking bribes and ignoring court stay orders.",
        "status": "In Progress",
        "hours_ago": 36
    },
    # 13. Hindi - P1 Dilapidated School Ceiling
    {
        "name": "Ramesh Chandra (PTA Member)",
        "phone": "+91-9415012345",
        "email": "ramesh.pta@example.com",
        "text": "राजकीय प्राथमिक विद्यालय, गोमती नगर लखनऊ में कक्षा 3 की छत का भारी प्लास्टर गिर गया है। कभी भी छत धंस सकती है, 60 मासूम बच्चों की जान को खतरा है।",
        "status": "In Progress",
        "hours_ago": 8
    },
    # 14. Tamil - P2 Ration Rice Black Marketing
    {
        "name": "Muthukumar S",
        "phone": "+91-9442019283",
        "email": "muthu.s@example.com",
        "text": "மதுரை அண்ணா நகர் நியாயவிலை கடையில் ஏழைகளுக்கான ரேஷன் அரிசி மற்றும் சர்க்கரையை கள்ளச்சந்தையில் விற்கின்றனர். எடையில் 3 கிலோ குறைத்து தருகின்றனர்.",
        "status": "Resolved",
        "hours_ago": 96
    },
    # 15. English - P3 Frequent Voltage Fluctuations
    {
        "name": "Deepak Mehta",
        "phone": "+91-9820012345",
        "email": "deepak.m@example.com",
        "text": "Extreme voltage fluctuation between 140V and 290V in Bandra West, Mumbai 400050 damaging refrigerators and air conditioners daily.",
        "status": "Resolved",
        "hours_ago": 120
    },
    # 16. Hindi - P2 Contaminated Ration Oil
    {
        "name": "Mohan Lal Gupta",
        "phone": "+91-9312019283",
        "email": "mohan.gupta@example.com",
        "text": "सस्ते गल्ले की सरकारी राशन दुकान से मिलावटी बदबूदार सरसों का तेल बांटा गया है, जिसे खाकर मोहल्ले के 10 लोग पेट दर्द से अस्पताल पहुंच गए हैं। खाद्य सुरक्षा अधिकारी जांच करें।",
        "status": "In Progress",
        "hours_ago": 18
    },
    # 17. Bengali - P2 Stagnant Drain Mosquito Outbreak
    {
        "name": "Rupa Sen",
        "phone": "+91-9831092837",
        "email": "rupa.sen@example.com",
        "text": "সল্টলেক সেক্টর ৫ এর ড্রেন বহুদিন ধরে পরিষ্কার করা হয়নি, কালো নোংরা জল উপচে পড়ছে এবং মশার চরম উপদ্রব হয়েছে। এলাকায় ডেঙ্গু আক্রান্তের সংখ্যা বাড়ছে।",
        "status": "In Progress",
        "hours_ago": 40
    },
    # 18. English - P1 Missing School Girl Search
    {
        "name": "Priya Nambiar",
        "phone": "+91-9847012345",
        "email": "priya.n@example.com",
        "text": "11-year old school girl missing after returning from school near Kaloor Junction Kochi 682017. Last seen at 3:30 PM. Urgent child alert dispatch requested.",
        "status": "In Progress",
        "hours_ago": 5
    },
    # 19. Marathi - P2 Patwari Bribery for 7/12 Extract
    {
        "name": "Eknath Shinde (Farmer)",
        "phone": "+91-9823019283",
        "email": "eknath.s@example.com",
        "text": "सातारा जिल्ह्यातील खटाव तालुक्यात तलाठी ७/१२ उताऱ्यावरील वारस नोंदीसाठी २५,००० रुपये लाच मागत आहे. पैसे न दिल्यास फेरफार रद्द करण्याची धमकी देत आहे.",
        "status": "In Progress",
        "hours_ago": 55
    },
    # 20. English - P3 Non-Functional Streetlights Dark Alley
    {
        "name": "Siddharth Roy",
        "phone": "+91-9811092837",
        "email": "siddharth.r@example.com",
        "text": "Streetlights non functional for entire 800 meter stretch on Outer Ring Road near Safdarjung Enclave New Delhi 110029 causing dark hazard for night pedestrians.",
        "status": "Resolved",
        "hours_ago": 150
    },
    # 21. Hinglish - P2 Open Drain Near Primary School
    {
        "name": "Mohd. Shakeel",
        "phone": "+91-9918012345",
        "email": "shakeel.m@example.com",
        "text": "Old Faridabad railway station ke paas school boundary ke sath khula nala beh raha hai, foul smell aur bacho ke girne ka dar bana hua hai.",
        "status": "In Progress",
        "hours_ago": 22
    },
    # 22. Hindi - P1 Dead Animal In Residential Colony
    {
        "name": "Satish Verma",
        "phone": "+91-9891012345",
        "email": "satish.v@example.com",
        "text": "सेक्टर 21 रोहिणी के पार्क के कोने में 3 दिन से मृत गोवंश पड़ा है जो सड़ रहा है। नगर निगम की गाड़ी बार-बार शिकायत के बाद भी नहीं आई। महामारी फैलने का खतरा है।",
        "status": "Field Inspection Scheduled",
        "hours_ago": 7
    },
    # 23. Tamil - P1 School Mid Day Meal Poisoning
    {
        "name": "Selvi Meenakshi",
        "phone": "+91-9443019283",
        "email": "selvi.m@example.com",
        "text": "திருச்சி அரசு பள்ளியில் வழங்கப்பட்ட மதிய உணவில் பல்லி விழுந்ததால் 20 மாணவர்கள் மயக்கமடைந்து மருத்துவமனையில் அனுமதிக்கப்பட்டுள்ளனர். பள்ளி நிர்வாகம் மீது விசாரணை தேவை.",
        "status": "In Progress",
        "hours_ago": 4
    },
    # 24. Telugu - P1 Leaning Electric Pole
    {
        "name": "Kishore Kumar Reddy",
        "phone": "+91-9849019283",
        "email": "kishore.k@example.com",
        "text": "విజయవాడ గాంధీ నగర్‌లో భారీ విద్యుత్ స్తంభం పూర్తిగా వంగిపోయి ఇళ్లపై పడేలా ఉంది, వైర్లు కిందకు వేలాడుతున్నాయి. ఏ క్షణమైనా పెను ప్రమాదం జరగవచ్చు.",
        "status": "Field Inspection Scheduled",
        "hours_ago": 2
    },
    # 25. English - P2 Public Toilet Overflowing
    {
        "name": "Tanmay Deshpande",
        "phone": "+91-9821012345",
        "email": "tanmay.d@example.com",
        "text": "Public toilet complex at Dadar West railway station Mumbai 400028 has blocked drains and sewage flooding platform approach road. Zero water in taps.",
        "status": "Resolved",
        "hours_ago": 80
    },
    # 26. Hindi - P3 Noise Pollution After Midnight
    {
        "name": "Dr. Hemant Bhardwaj",
        "phone": "+91-9810019283",
        "email": "dr.hemant@example.com",
        "text": "वसंत कुंज सेक्टर सी में बैंक्वेट हॉल वाले रात 2 बजे तक तेज आवाज में डीजे बजा रहे हैं, जिससे मरीजों और परीक्षा की तैयारी कर रहे छात्रों को भारी परेशानी हो रही है।",
        "status": "Resolved",
        "hours_ago": 110
    },
    # 27. English - P1 Highway Waterlogging and Cave-in
    {
        "name": "Naveen Jindal",
        "phone": "+91-9812019283",
        "email": "naveen.j@example.com",
        "text": "Submerged road and 3-meter deep cave-in on NH-8 service lane near IFFCO Chowk Gurugram 122002. Multiple cars submerged in rainwater.",
        "status": "In Progress",
        "hours_ago": 9
    },
    # 28. Marathi - P2 Contaminated River Water Supply
    {
        "name": "Pandurang Jadhav",
        "phone": "+91-9820092837",
        "email": "pandurang.j@example.com",
        "text": "कोल्हापूर महानगरपालिकेकडून पंचगंगा नदीतील रासायनिक सांडपाणी प्रक्रिया न करता थेट पिण्यासाठी सोडले जात आहे. पाण्यात तीव्र दुर्गंधी येत आहे.",
        "status": "In Progress",
        "hours_ago": 30
    },
    # 29. English - P2 Denied Maternity Benefit at Anganwadi
    {
        "name": "Manjula Nair (ASHA Worker)",
        "phone": "+91-9447012345",
        "email": "manjula.asha@example.com",
        "text": "Anganwadi center in Ward 12 Palakkad Kerala 678001 turned away 14 pregnant and lactating mothers for PMMVY financial assistance citing fake server outage.",
        "status": "In Progress",
        "hours_ago": 44
    },
    # 30. Bengali - P3 Illegal Fee Demand by School
    {
        "name": "Sourav Mukherjee",
        "phone": "+91-9832019283",
        "email": "sourav.m@example.com",
        "text": "হাওড়ার একটি বেসরকারি স্কুল দশম শ্রেণির অ্যাডমিট কার্ড আটকে রেখে ২৫,০০০ টাকা বেআইনি ভবন ফি দাবি করছে। বোর্ডের নিয়ম লঙ্ঘন করা হচ্ছে।",
        "status": "Resolved",
        "hours_ago": 130
    },
    # 31. Hindi - P1 Snake Serum Shortage in District Hospital
    {
        "name": "Baldev Singh",
        "phone": "+91-9828019283",
        "email": "baldev.s@example.com",
        "text": "सामुदायिक स्वास्थ्य केंद्र सीएचसी बांदीकुई दौसा में सांप के काटने का एंटी-वेनम इंजेक्शन उपलब्ध नहीं है। एक किसान की हालत अत्यंत गंभीर है, तुरंत दवा भिजवाएं।",
        "status": "Field Inspection Scheduled",
        "hours_ago": 3
    },
    # 32. English - P4 Digital Meter Discrepancy
    {
        "name": "Amitabh Sen",
        "phone": "+91-9830092837",
        "email": "amitabh.sen@example.com",
        "text": "Electricity consumer account 400192837 Salt Lake Kolkata 700091 billed for 1800 units while apartment was locked during family vacation. Meter calibration check required.",
        "status": "Resolved",
        "hours_ago": 200
    },
    # 33. Hinglish - P1 Eve Teasing Outside Coaching Institute
    {
        "name": "Neha Sharma (Student)",
        "phone": "+91-9811827364",
        "email": "neha.coaching@example.com",
        "text": "Laxmi Nagar Metro station gate 3 ke bahar daily sham ko ladke coaching se nikalne wali ladkiyo ko gherte hain aur bike se peecha karte hain, police helpline pick nahi kar rahi.",
        "status": "In Progress",
        "hours_ago": 7
    },
    # 34. Tamil - P2 Damaged Bus Stop Roof
    {
        "name": "V. Shanmugam",
        "phone": "+91-9445012345",
        "email": "shanmugam.v@example.com",
        "text": "தாம்பரம் பேருந்து நிறுத்தத்தின் மேற்கூரை உடைந்து ஆபத்தான நிலையில் தொங்குகிறது. மழைக்காலத்தில் பயணிகள் நிற்க வழியின்றி அவதிப்படுகின்றனர்.",
        "status": "Resolved",
        "hours_ago": 160
    },
    # 35. English - P1 Gas Cylinder Black Marketing & Leakage
    {
        "name": "Kunal Bhasin",
        "phone": "+91-9810912837",
        "email": "kunal.b@example.com",
        "text": "Commercial LPG godown in residential basement Sector 14 Gurgaon 122001 illegally decanting domestic gas into commercial cylinders with strong gas leak smell risking massive explosion.",
        "status": "Field Inspection Scheduled",
        "hours_ago": 2
    }
]


def seed_database():
    """Populate SQLite database with representative multilingual grievances."""
    print("=" * 65)
    print("🌱 Seeding Grievance Database with Representative Real Data...")
    print("=" * 65)

    # Check if complaints table already has records
    existing = db.list_complaints(limit=5)
    if existing["total"] >= len(SEED_COMPLAINTS):
        print(f"ℹ️ Database already contains {existing['total']} complaints. Skipping duplicate seeding.")
        return

    now = datetime.now(timezone.utc)
    count = 0

    for item in SEED_COMPLAINTS:
        text = item["text"]
        nlp_res = nlp_engine.process_complaint(text)

        created_dt = now - timedelta(hours=item["hours_ago"])
        created_str = created_dt.strftime("%Y-%m-%d %H:%M:%S UTC")

        complaint = db.create_complaint(
            citizen_name=item["name"],
            original_text=text,
            nlp_result=nlp_res,
            citizen_phone=item.get("phone", ""),
            citizen_email=item.get("email", ""),
            custom_status=item.get("status", "In Progress"),
            created_at_override=created_str
        )
        count += 1
        print(f"[{count:2d}] Seeded {complaint['tracking_id']} | {complaint['detected_language_name']:<10} | {complaint['department']:<32} | {complaint['urgency_level']}")

    print(f"\n✅ Successfully seeded {count} multilingual grievances into SQLite database.")


if __name__ == "__main__":
    seed_database()
