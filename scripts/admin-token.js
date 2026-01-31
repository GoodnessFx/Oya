const jwt = require('jsonwebtoken');
require('dotenv').config();

const subject = process.argv.includes('--subject')
  ? process.argv[process.argv.indexOf('--subject') + 1]
  : 'admin@oya';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET not set');
  process.exit(1);
}

const token = jwt.sign({ sub: subject, scope: 'admin' }, process.env.JWT_SECRET, {
  issuer: 'oya',
  expiresIn: '7d',
});

console.log(token);
