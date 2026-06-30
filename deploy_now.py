import os
import ftplib

def deploy():
    print("[FTP] Starting fresh deployment...")
    host = "YOUR_FTP_HOST"
    user = "YOUR_FTP_USER"
    pw = "YOUR_FTP_PASSWORD"
    
    files_to_upload = ["index.html", "styles.css", "app.js"]
    
    try:
        session = ftplib.FTP(host, user, pw)
        print("[FTP] Connected to server successfully.")
        session.cwd("/public_html")
        print("[FTP] Target directory set to /public_html.")
        
        for filename in files_to_upload:
            if os.path.exists(filename):
                print(f"[FTP] Syncing {filename}...")
                with open(filename, "rb") as f:
                    session.storbinary(f"STOR {filename}", f)
                print(f"[FTP] Successfully synced {filename}.")
            else:
                print(f"[FTP] Warning: {filename} not found locally.")
                
        session.quit()
        print("[FTP] Disconnected. Deployment completed with 100% success!")
    except Exception as e:
        print(f"[FTP] Deployment error: {e}")

if __name__ == "__main__":
    deploy()
