import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables directly from Next.js .env.local file
load_dotenv('.env.local')

# --- Configuration ---
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase credentials not found in .env.local")

# --- SMTP Configuration ---
# Update these with your actual email credentials (e.g., Gmail App Password)
# If using Gmail, you MUST generate an "App Password" from your Google Account settings:
# https://myaccount.google.com/apppasswords
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
EMAIL_ADDRESS = "almazwebmaster@gmail.com"
EMAIL_PASSWORD = "wffu lgxl nhgz mucp"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def send_email(to_email, order_ref, total):
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"Order Confirmation {order_ref} - Halley Medical Supplies"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #333;">
        <h2>Thank you for your order!</h2>
        <p>Your order <strong>{order_ref}</strong> has been successfully placed using Cash on Delivery.</p>
        <p><strong>Total Amount:</strong> AED {total}</p>
        <br>
        <p>We will contact you shortly to confirm the delivery schedule.</p>
        <p>Best regards,<br>Halley Medical Supplies</p>
      </body>
    </html>
    """
    msg.attach(MIMEText(html, "html"))

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
        server.send_message(msg)

def process_pending_orders():
    print("Checking for new orders...")
    
    # Find orders that are pending
    response = supabase.table('orders').select('*').eq('status', 'pending').execute()
    orders = response.data
    
    if not orders:
        print("No pending orders found.")
        return

    for order in orders:
        # Determine email (either guest or fetch from users table)
        to_email = order.get('guest_email')
        
        if not to_email and order.get('user_id'):
            # Fetch user email if logged in
            user_res = supabase.table('users').select('email').eq('id', order['user_id']).execute()
            if user_res.data:
                to_email = user_res.data[0]['email']

        if to_email:
            try:
                print(f"Sending email for order {order['reference_id']} to {to_email}...")
                send_email(to_email, order['reference_id'], order['total'])
                
                # Mark as processing so we don't email them again
                supabase.table('orders').update({'status': 'processing'}).eq('id', order['id']).execute()
                print("Success!")
            except Exception as e:
                print(f"Failed to send email to {to_email}: {e}")
        else:
            print(f"No email found for order {order['reference_id']}")

if __name__ == "__main__":
    process_pending_orders()
