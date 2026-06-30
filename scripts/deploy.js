const ftp  = require('basic-ftp');
const fs   = require('fs');
const path = require('path');

const configPath = path.resolve(__dirname, '..', 'ftp-config.json');
if (!fs.existsSync(configPath)) {
  console.error('❌  ftp-config.json not found. Copy it from ftp-config.json and fill in your credentials.');
  process.exit(1);
}

const config  = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const distDir = path.resolve(__dirname, '..', 'dist');

async function deploy() {
  const client = new ftp.Client();
  client.ftp.verbose = false;

  try {
    console.log('\n🔨  Building...');
    require('child_process').execSync('node scripts/build-static.js', {
      cwd: path.resolve(__dirname, '..'),
      stdio: 'inherit'
    });

    console.log('\n📡  Connecting to Hostinger FTP...');
    await client.access({
      host:     config.host,
      user:     config.user,
      password: config.password,
      port:     config.port || 21,
      secure:   config.secure || false
    });

    console.log(`📂  Uploading dist/ → ${config.remoteDir} ...\n`);
    await client.ensureDir(config.remoteDir);
    // await client.clearWorkingDir();
    await client.uploadFromDir(distDir);

    console.log('\n✅  Deploy complete! Your site is live on Hostinger.\n');
  } catch (err) {
    console.error('\n❌  Deploy failed:', err.message);
    process.exit(1);
  } finally {
    client.close();
  }
}

deploy();
