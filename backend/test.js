// // test.js
// const fetch = require("node-fetch");

// async function testRunCode() {
//   try {
//     const response = await fetch("http://localhost:5000/run-code", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         source_code: '#include <stdio.h>\nint main(){printf("Hello Jerin!\\n");return 0;}'
//       }),
//     });

//     const data = await response.json();
//     console.log("Output:", data.output);
//     console.log("Success:", data.success);
//   } catch (err) {
//     console.error("Error:", err);
//   }
// }

// testRunCode();
