const fs = require('fs');
let code = fs.readFileSync('src/components/SecurityMeshModal.tsx', 'utf8');

code = code.replace(/onAuthorize: \(\) => void;/, 'onAuthorize: (pin: string) => void;');
code = code.replace(/onAuthorize\(\);/, 'onAuthorize("0000");');
code = code.replace(/onAuthorize\(\);/, 'onAuthorize(pinInput);'); // The second occurrence is inside verifyPin

fs.writeFileSync('src/components/SecurityMeshModal.tsx', code);
