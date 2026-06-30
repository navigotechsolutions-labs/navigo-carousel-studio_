import ftplib

def test_ftp():
    host = "YOUR_FTP_HOST"
    user = "YOUR_FTP_USER"
    pw = "YOUR_FTP_PASSWORD"
    
    print("[FTP Test] Attempting standard connection...")
    try:
        ftp = ftplib.FTP()
        ftp.connect(host, 21, timeout=10)
        print("[FTP Test] Connected to host. Sending login...")
        ftp.login(user, pw)
        print("[FTP Test] Login successful!")
        ftp.set_pasv(True)
        print("[FTP Test] Passive mode enabled. Listing directory:")
        print(ftp.nlst())
        ftp.quit()
    except Exception as e:
        print(f"[FTP Test] Standard attempt failed: {e}")
        
    print("\n[FTP Test] Attempting Active connection...")
    try:
        ftp = ftplib.FTP()
        ftp.connect(host, 21, timeout=10)
        ftp.login(user, pw)
        ftp.set_pasv(False)
        print("[FTP Test] Active mode login successful!")
        ftp.quit()
    except Exception as e:
        print(f"[FTP Test] Active attempt failed: {e}")

if __name__ == "__main__":
    test_ftp()
