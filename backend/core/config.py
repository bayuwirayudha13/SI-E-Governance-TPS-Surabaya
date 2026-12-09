import os
from dotenv import load_dotenv

load_dotenv()

BREVO_API_KEY = os.getenv("BREVO_API_KEY")
BREVO_SENDER_EMAIL = os.getenv("BREVO_SENDER_EMAIL")
BREVO_SENDER_NAME = os.getenv(
    "BREVO_SENDER_NAME",
    "SI-PETASAN SUROBOYO"
)

OTP_EXPIRE_MINUTES = int(
    os.getenv("OTP_EXPIRE_MINUTES", "5")
)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

# API key Geoapify untuk saran/autocomplete alamat warga (opsional).
# Daftar gratis di https://myprojects.geoapify.com (3.000 request/hari).
GEOAPIFY_API_KEY = (os.getenv("GEOAPIFY_API_KEY") or "").strip()