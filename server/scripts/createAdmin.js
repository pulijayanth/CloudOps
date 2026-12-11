require('dotenv').config();

const readline = require('node:readline');
const mongoose = require('mongoose');
const User = require('../src/models/User');

function askVisible(prompt) {
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => terminal.question(prompt, (answer) => {
    terminal.close();
    resolve(answer.trim());
  }));
}

function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      reject(new Error('Run this command in the VS Code integrated terminal.'));
      return;
    }

    const input = process.stdin;
    let value = '';
    process.stdout.write(prompt);
    input.setEncoding('utf8');
    input.setRawMode(true);
    input.resume();

    function finish(result, error) {
      input.off('data', onData);
      input.setRawMode(false);
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(result);
    }

    function onData(chunk) {
      for (const character of chunk) {
        if (character === '\u0003') {
          finish('', new Error('Admin setup cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          finish(value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1);
        } else if (character >= ' ') {
          value += character;
        }
      }
    }

    input.on('data', onData);
  });
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from server/.env.');
  const name = await askVisible('Admin name: ');
  const email = (await askVisible('Admin email: ')).toLowerCase();
  const password = await askHidden('Admin password (input hidden): ');
  const confirmation = await askHidden('Confirm password (input hidden): ');

  if (!name || name.length > 80) throw new Error('Enter a name of 1–80 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Password must be at least 8 characters and at most 72 UTF-8 bytes.');
  }
  if (password !== confirmation) throw new Error('Passwords did not match.');

  await mongoose.connect(process.env.MONGODB_URI);
  if (await User.exists({ role: 'admin' })) throw new Error('An admin account already exists.');
  await User.create({ name, email, passwordHash: password, role: 'admin' });
  console.log('Admin account created. Sign in through POST /api/auth/login.');
}

main()
  .catch((error) => {
    console.error(error.message || 'Admin account setup failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
