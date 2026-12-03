const {
  validateFullName,
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword,
  validatePinCode,
  validateAddress,
  validateNumeric,
  validateFileUpload
} = require('../../src/lib/validation');

let passed = 0;
let failed = 0;

function assert(condition, desc) {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`FAILED: ${desc}`);
  }
}

// 1. Name tests
assert(validateFullName('Rahul Sharma').isValid, 'Valid name');
assert(validateFullName('Rahul-Singh').isValid, 'Valid hyphenated name');
assert(validateFullName('अमित कुमार').isValid, 'Valid Unicode Indian name');
assert(!validateFullName('R').isValid, 'Too short name (<2)');
assert(!validateFullName('Rahul 123').isValid, 'Numbers in name rejected');
assert(!validateFullName('   ').isValid, 'Empty/whitespace name rejected');

// 2. Email tests
assert(validateEmail('test@example.com').isValid, 'Valid email');
assert(validateEmail('USER@DOMAIN.CO.IN').isValid, 'Case normalization');
assert(!validateEmail('invalid-email').isValid, 'Missing @ and domain');
assert(!validateEmail('test..user@example.com').isValid, 'Consecutive dots rejected');
assert(!validateEmail('test user@example.com').isValid, 'Spaces in email rejected');

// 3. Indian Phone tests
assert(validatePhone('9876543210').isValid, 'Valid 10-digit phone starting with 9');
assert(validatePhone('+91 9876543210').isValid, '+91 prefix sanitized correctly');
assert(validatePhone('6123456789').isValid, 'Starts with 6 accepted');
assert(!validatePhone('5123456789').isValid, 'Starts with 5 rejected');
assert(!validatePhone('98765').isValid, 'Fewer than 10 digits rejected');
assert(!validatePhone('987654321099').isValid, 'More than 10 digits rejected');
assert(!validatePhone('987654321a').isValid, 'Non-digits rejected');

// 4. Password tests
assert(validatePassword('Strong@123', true).isValid, 'Strong password accepted');
assert(!validatePassword('weak', true).isValid, 'Password < 8 rejected');
assert(!validatePassword('alllowercase1@', true).isValid, 'Missing uppercase rejected');
assert(!validatePassword('ALLUPPERCASE1@', true).isValid, 'Missing lowercase rejected');
assert(!validatePassword('NoSpecialChar1', true).isValid, 'Missing special char rejected');
assert(!validatePassword('NoNumbers@@@', true).isValid, 'Missing number rejected');
assert(validateConfirmPassword('Strong@123', 'Strong@123').isValid, 'Matching confirm password');
assert(!validateConfirmPassword('Strong@123', 'Different@123').isValid, 'Mismatched confirm password rejected');

// 5. PIN Code tests
assert(validatePinCode('110001').isValid, 'Valid Indian PIN code (Delhi)');
assert(validatePinCode('560102').isValid, 'Valid Indian PIN code (Bangalore)');
assert(!validatePinCode('010001').isValid, 'PIN starting with 0 rejected');
assert(!validatePinCode('12345').isValid, 'PIN with 5 digits rejected');
assert(!validatePinCode('1234567').isValid, 'PIN with 7 digits rejected');

// 6. Address & Numeric tests
assert(validateAddress('Flat 402, Lotus Apartments, Sector 62').isValid, 'Valid address');
assert(!validateAddress('Hi').isValid, 'Too short address rejected');
assert(validateNumeric(150, { min: 10, max: 500 }).isValid, 'Valid numeric value');
assert(!validateNumeric(-5, { min: 0 }).isValid, 'Negative numeric value rejected');

// 7. File upload tests
const validFile = { name: 'prescription.jpg', size: 1024 * 1024, type: 'image/jpeg' };
const dangerousFile = { name: 'hack.exe', size: 1024, type: 'application/x-msdownload' };
const oversizedFile = { name: 'huge.pdf', size: 10 * 1024 * 1024, type: 'application/pdf' };
assert(validateFileUpload(validFile).isValid, 'Valid image file accepted');
assert(!validateFileUpload(dangerousFile).isValid, 'Executable file rejected');
assert(!validateFileUpload(oversizedFile, { maxSizeMB: 5 }).isValid, 'Oversized file rejected');

console.log(`\nTEST RESULTS: ${passed} PASSED, ${failed} FAILED\n`);
if (failed > 0) process.exit(1);
