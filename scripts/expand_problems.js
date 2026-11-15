// scripts/expand_problems.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const problemsPath = path.resolve(__dirname, "../database/seeds/problems.json");
const existingProblems = JSON.parse(fs.readFileSync(problemsPath, "utf-8"));

console.log(`Read ${existingProblems.length} existing problems.`);

// Map of category assignments for the 43 existing problems
const existingCategoryMap = {
  cs_001_greatest_of_three: "Basic Math and Conditionals",
  cs_002_sum_of_n_natural_numbers: "Loops and Iteration",
  cs_003_gross_salary_calculation: "Basic Math and Conditionals",
  cs_004_compare_and_parity: "Basic Math and Conditionals",
  cs_005_percentage_and_result_classification: "Basic Math and Conditionals",
  cs_006_multiples_of_5_do_while: "Loops and Iteration",
  cs_007_udf_addition_no_return: "Basic Math and Conditionals",
  cs_008_fibonacci_recursive: "Recursion and Functions",
  cs_009_sort_array_ascending: "Arrays and Sorting",
  cs_010_string_palindrome: "Strings and Text Processing",
  cs_011_structure_students_total_sort: "Pointers and Structures",
  cs_012_pointer_create_initialize_access: "Pointers and Structures",
  cs_020_reverse_number: "Number Theory",
  cs_021_check_prime: "Number Theory",
  cs_022_armstrong_number: "Number Theory",
  cs_023_sum_of_digits: "Number Theory",
  cs_024_palindrome_number: "Number Theory",
  cs_025_swap_two_numbers: "Basic Math and Conditionals",
  cs_026_largest_element_array: "Arrays and Sorting",
  cs_027_smallest_element_array: "Arrays and Sorting",
  cs_028_linear_search: "Arrays and Sorting",
  cs_029_count_vowels: "Strings and Text Processing",
  cs_030_stack_using_array: "Data Structures",
  cs_031_queue_using_array: "Data Structures",
  cs_032_insert_linked_list: "Data Structures",
  cs_033_delete_linked_list: "Data Structures",
  cs_034_inorder_traversal: "Data Structures",
  cs_035_add_two_matrices: "Matrix Operations",
  cs_036_multiply_matrices: "Matrix Operations",
  cs_037_reverse_string: "Strings and Text Processing",
  cs_038_compare_strings: "Strings and Text Processing",
  cs_039_copy_string: "Strings and Text Processing",
  cs_040_count_words: "Strings and Text Processing",
  cs_041_remove_spaces: "Strings and Text Processing",
  cs_042_char_frequency: "Strings and Text Processing",
  cs_043_read_from_file: "File Handling",
  cs_044_write_to_file: "File Handling",
  cs_045_copy_file: "File Handling",
  cs_046_count_lines_file: "File Handling",
  cs_047_bitwise_and: "Bit Manipulation",
  cs_048_check_power_of_2: "Bit Manipulation",
  cs_049_star_patterns: "Loops and Iteration",
  cs_050_number_patterns: "Loops and Iteration"
};

// Clean up existing problems (fix trailing quotes, sync category, etc.)
const cleanedExisting = existingProblems.map(p => {
  const updated = { ...p };
  updated.category = existingCategoryMap[p.key] || "Basic Math and Conditionals";
  
  // Clean trailing quotes in existing labels
  if (updated.intentLabel) {
    updated.intentLabel = updated.intentLabel.replace(/'+/g, "");
  }
  // Fix linear search label
  if (updated.key === "cs_028_linear_search") {
    updated.intentLabel = "linear_search";
  }
  return updated;
});

// The 57 new problems
const newProblems = [
  // ----------------------------------------------------
  // Domain 1: Basic Math and Conditionals (+6 -> total 12)
  // ----------------------------------------------------
  {
    key: "cs_051_simple_interest",
    name: "Calculate Simple Interest",
    intentLabel: "calculate_simple_interest",
    category: "Basic Math and Conditionals",
    language: "c",
    description: "Calculate and print the simple interest given principal (P), rate of interest (R), and time (T). Formula: SI = (P * R * T) / 100. Output rounded to 2 decimal places.",
    evaluation: {
      testcases: [
        { input: "1000 5 2\n", expected: "100.00" },
        { input: "5000 7.5 3\n", expected: "1125.00" },
        { input: "20000 10 1.5\n", expected: "3000.00" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    float p, r, t, si;\n    if (scanf(\"%f %f %f\", &p, &r, &t) == 3) {\n        si = (p * r * t) / 100.0;\n        printf(\"%.2f\", si);\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_052_temperature_converter",
    name: "Celsius to Fahrenheit Converter",
    intentLabel: "convert_temperature",
    category: "Basic Math and Conditionals",
    language: "c",
    description: "Convert a temperature value given in Celsius to Fahrenheit. Formula: F = (C * 9/5) + 32. Print result with 2 decimal places.",
    evaluation: {
      testcases: [
        { input: "0\n", expected: "32.00" },
        { input: "100\n", expected: "212.00" },
        { input: "-40\n", expected: "-40.00" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    float c, f;\n    if (scanf(\"%f\", &c) == 1) {\n        f = (c * 9.0 / 5.0) + 32.0;\n        printf(\"%.2f\", f);\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_053_leap_year",
    name: "Check Leap Year",
    intentLabel: "check_leap_year",
    category: "Basic Math and Conditionals",
    language: "c",
    description: "Determine whether a given Gregorian calendar year is a leap year. Print 'Leap Year' or 'Not Leap Year'.",
    evaluation: {
      testcases: [
        { input: "2024\n", expected: "Leap Year" },
        { input: "1900\n", expected: "Not Leap Year" },
        { input: "2000\n", expected: "Leap Year" },
        { input: "2023\n", expected: "Not Leap Year" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int year;\n    if (scanf(\"%d\", &year) == 1) {\n        if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0))\n            printf(\"Leap Year\");\n        else\n            printf(\"Not Leap Year\");\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_054_vowel_or_consonant",
    name: "Check Vowel or Consonant Character",
    intentLabel: "check_vowel_or_consonant",
    category: "Basic Math and Conditionals",
    language: "c",
    description: "Check if a given single alphabet character is a vowel or a consonant. Print 'Vowel' or 'Consonant'.",
    evaluation: {
      testcases: [
        { input: "a\n", expected: "Vowel" },
        { input: "E\n", expected: "Vowel" },
        { input: "z\n", expected: "Consonant" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <ctype.h>\nint main() {\n    char ch;\n    if (scanf(\" %c\", &ch) == 1) {\n        char lower = tolower(ch);\n        if (lower == 'a' || lower == 'e' || lower == 'i' || lower == 'o' || lower == 'u')\n            printf(\"Vowel\");\n        else\n            printf(\"Consonant\");\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_055_quadratic_equation",
    name: "Roots of a Quadratic Equation",
    intentLabel: "solve_quadratic_equation",
    category: "Basic Math and Conditionals",
    language: "c",
    description: "Find the nature of the roots of a quadratic equation ax^2 + bx + c = 0. Print 'Real and Distinct', 'Real and Equal', or 'Complex'.",
    evaluation: {
      testcases: [
        { input: "1 -5 6\n", expected: "Real and Distinct" },
        { input: "1 -4 4\n", expected: "Real and Equal" },
        { input: "1 2 5\n", expected: "Complex" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    float a, b, c, d;\n    if (scanf(\"%f %f %f\", &a, &b, &c) == 3) {\n        d = b * b - 4 * a * c;\n        if (d > 0)\n            printf(\"Real and Distinct\");\n        else if (d == 0)\n            printf(\"Real and Equal\");\n        else\n            printf(\"Complex\");\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_056_calculator_switch",
    name: "Simple Calculator Using Switch Case",
    intentLabel: "simple_calculator",
    category: "Basic Math and Conditionals",
    language: "c",
    description: "Perform basic arithmetic (+, -, *, /) on two integers using a switch statement.",
    evaluation: {
      testcases: [
        { input: "+ 10 20\n", expected: "30" },
        { input: "- 50 15\n", expected: "35" },
        { input: "* 6 7\n", expected: "42" },
        { input: "/ 20 4\n", expected: "5" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    char op;\n    int a, b;\n    if (scanf(\" %c %d %d\", &op, &a, &b) == 3) {\n        switch(op) {\n            case '+': printf(\"%d\", a + b); break;\n            case '-': printf(\"%d\", a - b); break;\n            case '*': printf(\"%d\", a * b); break;\n            case '/': if(b != 0) printf(\"%d\", a / b); break;\n            default: printf(\"Invalid\");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 2: Number Theory (+5 -> total 10)
  // ----------------------------------------------------
  {
    key: "cs_057_gcd_lcm",
    name: "GCD and LCM of Two Numbers",
    intentLabel: "calculate_gcd_lcm",
    category: "Number Theory",
    language: "c",
    description: "Calculate and print the Greatest Common Divisor (GCD) and Least Common Multiple (LCM) of two integers separated by space.",
    evaluation: {
      testcases: [
        { input: "12 18\n", expected: "6 36" },
        { input: "17 19\n", expected: "1 323" },
        { input: "24 60\n", expected: "12 120" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint gcd(int a, int b) {\n    while (b != 0) {\n        int t = b;\n        b = a % b;\n        a = t;\n    }\n    return a;\n}\nint main() {\n    int a, b;\n    if (scanf(\"%d %d\", &a, &b) == 2) {\n        int g = gcd(a, b);\n        int l = (a / g) * b;\n        printf(\"%d %d\", g, l);\n    }\n    return 0;\n}",
      timeComplexity: "O(log(min(a,b)))",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_058_perfect_number",
    name: "Check Perfect Number",
    intentLabel: "check_perfect_number",
    category: "Number Theory",
    language: "c",
    description: "Check if a given positive integer is a Perfect Number (equal to the sum of its proper positive divisors). Print 'Perfect Number' or 'Not Perfect Number'.",
    evaluation: {
      testcases: [
        { input: "6\n", expected: "Perfect Number" },
        { input: "28\n", expected: "Perfect Number" },
        { input: "12\n", expected: "Not Perfect Number" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, sum = 0;\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 1; i <= n / 2; i++) {\n            if (n % i == 0) sum += i;\n        }\n        if (sum == n && n > 0)\n            printf(\"Perfect Number\");\n        else\n            printf(\"Not Perfect Number\");\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_059_factorial_number",
    name: "Factorial of a Number",
    intentLabel: "calculate_factorial",
    category: "Number Theory",
    language: "c",
    description: "Calculate and print the factorial of a non-negative integer n using an iterative loop.",
    evaluation: {
      testcases: [
        { input: "0\n", expected: "1" },
        { input: "5\n", expected: "120" },
        { input: "7\n", expected: "5040" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n;\n    long long fact = 1;\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 1; i <= n; i++) {\n            fact *= i;\n        }\n        printf(\"%lld\", fact);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_060_strong_number",
    name: "Strong Number Check",
    intentLabel: "check_strong_number",
    category: "Number Theory",
    language: "c",
    description: "Check if a number is a Strong Number (sum of the factorials of its digits equals the number itself, e.g. 145 = 1! + 4! + 5!). Print 'Strong Number' or 'Not Strong Number'.",
    evaluation: {
      testcases: [
        { input: "145\n", expected: "Strong Number" },
        { input: "2\n", expected: "Strong Number" },
        { input: "120\n", expected: "Not Strong Number" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint fact(int r) {\n    int f = 1;\n    for (int i = 1; i <= r; i++) f *= i;\n    return f;\n}\nint main() {\n    int n, temp, sum = 0;\n    if (scanf(\"%d\", &n) == 1) {\n        temp = n;\n        while (temp > 0) {\n            sum += fact(temp % 10);\n            temp /= 10;\n        }\n        if (sum == n)\n            printf(\"Strong Number\");\n        else\n            printf(\"Not Strong Number\");\n    }\n    return 0;\n}",
      timeComplexity: "O(d)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_061_prime_factors",
    name: "Prime Factors of a Number",
    intentLabel: "find_prime_factors",
    category: "Number Theory",
    language: "c",
    description: "Print all prime factors of a given number in ascending order separated by space.",
    evaluation: {
      testcases: [
        { input: "12\n", expected: "2 2 3" },
        { input: "315\n", expected: "3 3 5 7" },
        { input: "13\n", expected: "13" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        int first = 1;\n        while (n % 2 == 0) {\n            if (!first) printf(\" \");\n            printf(\"2\");\n            first = 0;\n            n /= 2;\n        }\n        for (int i = 3; i * i <= n; i += 2) {\n            while (n % i == 0) {\n                if (!first) printf(\" \");\n                printf(\"%d\", i);\n                first = 0;\n                n /= i;\n            }\n        }\n        if (n > 2) {\n            if (!first) printf(\" \");\n            printf(\"%d\", n);\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(sqrt(n))",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 3: Loops and Iteration (+4 -> total 8)
  // ----------------------------------------------------
  {
    key: "cs_062_multiplication_table",
    name: "Generate Multiplication Table",
    intentLabel: "generate_multiplication_table",
    category: "Loops and Iteration",
    language: "c",
    description: "Print the multiplication table of a given number n up to 10 in the format: n * i = result on separate lines.",
    evaluation: {
      testcases: [
        { input: "5\n", expected: "5 * 1 = 5\n5 * 2 = 10\n5 * 3 = 15\n5 * 4 = 20\n5 * 5 = 25\n5 * 6 = 30\n5 * 7 = 35\n5 * 8 = 40\n5 * 9 = 45\n5 * 10 = 50" },
        { input: "2\n", expected: "2 * 1 = 2\n2 * 2 = 4\n2 * 3 = 6\n2 * 4 = 8\n2 * 5 = 10\n2 * 6 = 12\n2 * 7 = 14\n2 * 8 = 16\n2 * 9 = 18\n2 * 10 = 20" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 1; i <= 10; i++) {\n            printf(\"%d * %d = %d\", n, i, n * i);\n            if (i < 10) printf(\"\\n\");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_063_floyds_triangle",
    name: "Print Floyd's Triangle Pattern",
    intentLabel: "print_floyds_triangle",
    category: "Loops and Iteration",
    language: "c",
    description: "Print Floyd's triangle with n rows using consecutive natural numbers starting from 1.",
    evaluation: {
      testcases: [
        { input: "3\n", expected: "1\n2 3\n4 5 6" },
        { input: "4\n", expected: "1\n2 3\n4 5 6\n7 8 9 10" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, num = 1;\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= i; j++) {\n                printf(\"%d\", num++);\n                if (j < i) printf(\" \");\n            }\n            if (i < n) printf(\"\\n\");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_064_pascal_triangle",
    name: "Pascal's Triangle",
    intentLabel: "print_pascals_triangle",
    category: "Loops and Iteration",
    language: "c",
    description: "Print the first n rows of Pascal's triangle with numbers separated by space on each line.",
    evaluation: {
      testcases: [
        { input: "3\n", expected: "1\n1 1\n1 2 1" },
        { input: "4\n", expected: "1\n1 1\n1 2 1\n1 3 3 1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        for (int line = 1; line <= n; line++) {\n            int c = 1;\n            for (int i = 1; i <= line; i++) {\n                printf(\"%d\", c);\n                if (i < line) printf(\" \");\n                c = c * (line - i) / i;\n            }\n            if (line < n) printf(\"\\n\");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_065_collatz_conjecture",
    name: "Collatz Conjecture Sequence",
    intentLabel: "collatz_sequence",
    category: "Loops and Iteration",
    language: "c",
    description: "Print the Hailstone (Collatz) sequence starting from n until it reaches 1. If n is even, n = n/2; if odd, n = 3n + 1.",
    evaluation: {
      testcases: [
        { input: "6\n", expected: "6 3 10 5 16 8 4 2 1" },
        { input: "1\n", expected: "1" },
        { input: "4\n", expected: "4 2 1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    long long n;\n    if (scanf(\"%lld\", &n) == 1) {\n        printf(\"%lld\", n);\n        while (n != 1) {\n            if (n % 2 == 0) n = n / 2;\n            else n = 3 * n + 1;\n            printf(\" %lld\", n);\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(steps)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 4: Arrays and Sorting (+8 -> total 12)
  // ----------------------------------------------------
  {
    key: "cs_066_binary_search",
    name: "Binary Search in Sorted Array",
    intentLabel: "binary_search",
    category: "Arrays and Sorting",
    language: "c",
    description: "Perform binary search on a sorted array of n integers for target key. Print 1-based index if found, or -1 if not found.",
    evaluation: {
      testcases: [
        { input: "5\n10 20 30 40 50\n30\n", expected: "3" },
        { input: "5\n10 20 30 40 50\n15\n", expected: "-1" },
        { input: "6\n1 3 5 7 9 11\n11\n", expected: "6" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, key;\n    if (scanf(\"%d\", &n) == 1) {\n        int arr[100];\n        for (int i = 0; i < n; i++) scanf(\"%d\", &arr[i]);\n        scanf(\"%d\", &key);\n        int low = 0, high = n - 1, ans = -1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (arr[mid] == key) { ans = mid + 1; break; }\n            else if (arr[mid] < key) low = mid + 1;\n            else high = mid - 1;\n        }\n        printf(\"%d\", ans);\n    }\n    return 0;\n}",
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_067_selection_sort",
    name: "Selection Sort Algorithm",
    intentLabel: "selection_sort",
    category: "Arrays and Sorting",
    language: "c",
    description: "Sort an array of n integers in ascending order using the Selection Sort algorithm.",
    evaluation: {
      testcases: [
        { input: "5\n64 25 12 22 11\n", expected: "11 12 22 25 64" },
        { input: "4\n4 3 2 1\n", expected: "1 2 3 4" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, arr[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &arr[i]);\n        for (int i = 0; i < n - 1; i++) {\n            int minIdx = i;\n            for (int j = i + 1; j < n; j++) {\n                if (arr[j] < arr[minIdx]) minIdx = j;\n            }\n            int temp = arr[minIdx];\n            arr[minIdx] = arr[i];\n            arr[i] = temp;\n        }\n        for (int i = 0; i < n; i++) {\n            printf(\"%d\", arr[i]);\n            if (i < n - 1) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_068_insertion_sort",
    name: "Insertion Sort Algorithm",
    intentLabel: "insertion_sort",
    category: "Arrays and Sorting",
    language: "c",
    description: "Sort an array of n integers in ascending order using the Insertion Sort algorithm.",
    evaluation: {
      testcases: [
        { input: "5\n12 11 13 5 6\n", expected: "5 6 11 12 13" },
        { input: "3\n3 1 2\n", expected: "1 2 3" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        for (int i = 1; i < n; i++) {\n            int key = a[i];\n            int j = i - 1;\n            while (j >= 0 && a[j] > key) {\n                a[j + 1] = a[j];\n                j--;\n            }\n            a[j + 1] = key;\n        }\n        for (int i = 0; i < n; i++) {\n            printf(\"%d\", a[i]);\n            if (i < n - 1) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_069_merge_sorted_arrays",
    name: "Merge Two Sorted Arrays",
    intentLabel: "merge_two_sorted_arrays",
    category: "Arrays and Sorting",
    language: "c",
    description: "Merge two sorted arrays of sizes n1 and n2 into a single sorted array.",
    evaluation: {
      testcases: [
        { input: "3\n1 3 5\n3\n2 4 6\n", expected: "1 2 3 4 5 6" },
        { input: "2\n10 20\n3\n5 15 25\n", expected: "5 10 15 20 25" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n1, n2, a[100], b[100], c[200];\n    if (scanf(\"%d\", &n1) == 1) {\n        for (int i = 0; i < n1; i++) scanf(\"%d\", &a[i]);\n        scanf(\"%d\", &n2);\n        for (int i = 0; i < n2; i++) scanf(\"%d\", &b[i]);\n        int i = 0, j = 0, k = 0;\n        while (i < n1 && j < n2) {\n            if (a[i] <= b[j]) c[k++] = a[i++];\n            else c[k++] = b[j++];\n        }\n        while (i < n1) c[k++] = a[i++];\n        while (j < n2) c[k++] = b[j++];\n        for (int idx = 0; idx < k; idx++) {\n            printf(\"%d\", c[idx]);\n            if (idx < k - 1) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n1 + n2)",
      spaceComplexity: "O(n1 + n2)"
    }
  },
  {
    key: "cs_070_remove_duplicates_array",
    name: "Remove Duplicates from Sorted Array",
    intentLabel: "remove_duplicates_from_array",
    category: "Arrays and Sorting",
    language: "c",
    description: "Remove duplicate elements from a sorted array and print unique elements separated by space.",
    evaluation: {
      testcases: [
        { input: "6\n1 1 2 2 3 3\n", expected: "1 2 3" },
        { input: "5\n10 10 10 10 10\n", expected: "10" },
        { input: "4\n1 2 3 4\n", expected: "1 2 3 4" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1 && n > 0) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int j = 0;\n        for (int i = 1; i < n; i++) {\n            if (a[i] != a[j]) {\n                j++;\n                a[j] = a[i];\n            }\n        }\n        for (int i = 0; i <= j; i++) {\n            printf(\"%d\", a[i]);\n            if (i < j) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_071_second_largest_element",
    name: "Find Second Largest Element in Array",
    intentLabel: "find_second_largest",
    category: "Arrays and Sorting",
    language: "c",
    description: "Find the second largest distinct element in an array of n integers. Print -1 if no second largest exists.",
    evaluation: {
      testcases: [
        { input: "5\n12 35 1 10 34\n", expected: "34" },
        { input: "3\n10 10 10\n", expected: "-1" },
        { input: "4\n5 1 2 4\n", expected: "4" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <limits.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int first = INT_MIN, second = INT_MIN;\n        for (int i = 0; i < n; i++) {\n            if (a[i] > first) {\n                second = first;\n                first = a[i];\n            } else if (a[i] > second && a[i] != first) {\n                second = a[i];\n            }\n        }\n        if (second == INT_MIN) printf(\"-1\");\n        else printf(\"%d\", second);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_072_rotate_array_k_steps",
    name: "Rotate Array by K Positions",
    intentLabel: "rotate_array",
    category: "Arrays and Sorting",
    language: "c",
    description: "Rotate an array of n integers to the right by k positions.",
    evaluation: {
      testcases: [
        { input: "5 2\n1 2 3 4 5\n", expected: "4 5 1 2 3" },
        { input: "4 1\n10 20 30 40\n", expected: "40 10 20 30" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nvoid rev(int *a, int l, int r) {\n    while (l < r) {\n        int t = a[l]; a[l] = a[r]; a[r] = t;\n        l++; r--;\n    }\n}\nint main() {\n    int n, k, a[100];\n    if (scanf(\"%d %d\", &n, &k) == 2) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        k = k % n;\n        rev(a, 0, n - 1);\n        rev(a, 0, k - 1);\n        rev(a, k, n - 1);\n        for (int i = 0; i < n; i++) {\n            printf(\"%d\", a[i]);\n            if (i < n - 1) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_073_reverse_array",
    name: "Reverse an Array in Place",
    intentLabel: "reverse_array",
    category: "Arrays and Sorting",
    language: "c",
    description: "Reverse an array of n integers in place without creating another array.",
    evaluation: {
      testcases: [
        { input: "4\n1 2 3 4\n", expected: "4 3 2 1" },
        { input: "5\n10 20 30 40 50\n", expected: "50 40 30 20 10" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int l = 0, r = n - 1;\n        while (l < r) {\n            int temp = a[l];\n            a[l] = a[r];\n            a[r] = temp;\n            l++; r--;\n        }\n        for (int i = 0; i < n; i++) {\n            printf(\"%d\", a[i]);\n            if (i < n - 1) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 5: Strings and Text Processing (+4 -> total 12)
  // ----------------------------------------------------
  {
    key: "cs_074_string_length",
    name: "String Length Without strlen",
    intentLabel: "calculate_string_length",
    category: "Strings and Text Processing",
    language: "c",
    description: "Calculate and print the length of a string without using the standard strlen library function.",
    evaluation: {
      testcases: [
        { input: "hello\n", expected: "5" },
        { input: "CodeSense\n", expected: "9" },
        { input: "a\n", expected: "1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    char str[100];\n    if (scanf(\"%s\", str) == 1) {\n        int len = 0;\n        while (str[len] != '\\0') len++;\n        printf(\"%d\", len);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_075_string_concatenation",
    name: "Concatenate Two Strings Without strcat",
    intentLabel: "string_concatenation",
    category: "Strings and Text Processing",
    language: "c",
    description: "Concatenate two input strings str1 and str2 without using the standard strcat function and print the combined string.",
    evaluation: {
      testcases: [
        { input: "Hello World\n", expected: "HelloWorld" },
        { input: "Code Sense\n", expected: "CodeSense" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    char s1[100], s2[100], res[200];\n    if (scanf(\"%s %s\", s1, s2) == 2) {\n        int i = 0, j = 0;\n        while (s1[i] != '\\0') { res[i] = s1[i]; i++; }\n        while (s2[j] != '\\0') { res[i] = s2[j]; i++; j++; }\n        res[i] = '\\0';\n        printf(\"%s\", res);\n    }\n    return 0;\n}",
      timeComplexity: "O(n + m)",
      spaceComplexity: "O(n + m)"
    }
  },
  {
    key: "cs_076_toggle_case",
    name: "Toggle Case of Each Character in String",
    intentLabel: "toggle_case_string",
    category: "Strings and Text Processing",
    language: "c",
    description: "Convert all uppercase characters in a string to lowercase and all lowercase characters to uppercase.",
    evaluation: {
      testcases: [
        { input: "Hello\n", expected: "hELLO" },
        { input: "cODE\n", expected: "Code" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    char s[100];\n    if (scanf(\"%s\", s) == 1) {\n        for (int i = 0; s[i] != '\\0'; i++) {\n            if (s[i] >= 'a' && s[i] <= 'z') s[i] -= 32;\n            else if (s[i] >= 'A' && s[i] <= 'Z') s[i] += 32;\n        }\n        printf(\"%s\", s);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_077_anagram_check",
    name: "Check If Two Strings Are Anagrams",
    intentLabel: "check_string_anagram",
    category: "Strings and Text Processing",
    language: "c",
    description: "Check if two input strings are anagrams of each other (contain exact same characters with identical frequencies). Print 'Anagram' or 'Not Anagram'.",
    evaluation: {
      testcases: [
        { input: "silent listen\n", expected: "Anagram" },
        { input: "triangle integral\n", expected: "Anagram" },
        { input: "hello world\n", expected: "Not Anagram" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <string.h>\nint main() {\n    char s1[100], s2[100];\n    if (scanf(\"%s %s\", s1, s2) == 2) {\n        int count[256] = {0};\n        if (strlen(s1) != strlen(s2)) {\n            printf(\"Not Anagram\");\n            return 0;\n        }\n        for (int i = 0; s1[i]; i++) {\n            count[(unsigned char)s1[i]]++;\n            count[(unsigned char)s2[i]]--;\n        }\n        for (int i = 0; i < 256; i++) {\n            if (count[i] != 0) {\n                printf(\"Not Anagram\");\n                return 0;\n            }\n        }\n        printf(\"Anagram\");\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 6: Pointers and Structures (+6 -> total 8)
  // ----------------------------------------------------
  {
    key: "cs_078_swap_pointers",
    name: "Swap Two Numbers Using Call by Reference",
    intentLabel: "swap_numbers_using_pointers",
    category: "Pointers and Structures",
    language: "c",
    description: "Swap two integer values using pointer references in a swap function and print the swapped values.",
    evaluation: {
      testcases: [
        { input: "10 20\n", expected: "20 10" },
        { input: "-5 15\n", expected: "15 -5" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nvoid swap(int *x, int *y) {\n    int t = *x;\n    *x = *y;\n    *y = t;\n}\nint main() {\n    int a, b;\n    if (scanf(\"%d %d\", &a, &b) == 2) {\n        swap(&a, &b);\n        printf(\"%d %d\", a, b);\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_079_array_sum_pointers",
    name: "Compute Sum of Array Elements Using Pointer Arithmetic",
    intentLabel: "sum_array_using_pointers",
    category: "Pointers and Structures",
    language: "c",
    description: "Calculate and print the sum of all elements in an array of n integers using pointer traversal (*ptr++).",
    evaluation: {
      testcases: [
        { input: "4\n1 2 3 4\n", expected: "10" },
        { input: "5\n10 20 30 40 50\n", expected: "150" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int *ptr = a;\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            sum += *ptr;\n            ptr++;\n        }\n        printf(\"%d\", sum);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_080_complex_number_addition",
    name: "Complex Number Addition Using Structures",
    intentLabel: "complex_number_addition",
    category: "Pointers and Structures",
    language: "c",
    description: "Add two complex numbers represented as struct Complex { int real; int imag; }. Print in format: real + imag i.",
    evaluation: {
      testcases: [
        { input: "3 4 1 2\n", expected: "4 + 6i" },
        { input: "5 2 3 7\n", expected: "8 + 9i" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nstruct Complex {\n    int real, imag;\n};\nint main() {\n    struct Complex c1, c2, res;\n    if (scanf(\"%d %d %d %d\", &c1.real, &c1.imag, &c2.real, &c2.imag) == 4) {\n        res.real = c1.real + c2.real;\n        res.imag = c1.imag + c2.imag;\n        printf(\"%d + %di\", res.real, res.imag);\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_081_employee_record_management",
    name: "Employee Details and Highest Salary Using Structure",
    intentLabel: "employee_record_system",
    category: "Pointers and Structures",
    language: "c",
    description: "Store details of n employees (id, name, salary) in a structure array and print the name of the employee with the highest salary.",
    evaluation: {
      testcases: [
        { input: "2\n101 Alice 50000\n102 Bob 65000\n", expected: "Bob" },
        { input: "3\n1 John 40000\n2 Sarah 80000\n3 David 60000\n", expected: "Sarah" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nstruct Employee {\n    int id;\n    char name[50];\n    float salary;\n};\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        struct Employee emp[100];\n        int maxIdx = 0;\n        for (int i = 0; i < n; i++) {\n            scanf(\"%d %s %f\", &emp[i].id, emp[i].name, &emp[i].salary);\n            if (emp[i].salary > emp[maxIdx].salary) maxIdx = i;\n        }\n        printf(\"%s\", emp[maxIdx].name);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_082_dynamic_memory_allocation",
    name: "Dynamic Memory Allocation for Array Using malloc",
    intentLabel: "dynamic_array_allocation",
    category: "Pointers and Structures",
    language: "c",
    description: "Dynamically allocate memory for an array of n integers using malloc, read values, print their sum, and free the allocated memory.",
    evaluation: {
      testcases: [
        { input: "3\n5 10 15\n", expected: "30" },
        { input: "4\n1 1 1 1\n", expected: "4" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        int *arr = (int *)malloc(n * sizeof(int));\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            scanf(\"%d\", &arr[i]);\n            sum += arr[i];\n        }\n        printf(\"%d\", sum);\n        free(arr);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_083_string_length_pointer",
    name: "Find String Length Using Pointer Navigation",
    intentLabel: "string_length_using_pointers",
    category: "Pointers and Structures",
    language: "c",
    description: "Compute the length of a string by pointer subtraction (end_ptr - start_ptr).",
    evaluation: {
      testcases: [
        { input: "computer\n", expected: "8" },
        { input: "pointer\n", expected: "7" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    char str[100];\n    if (scanf(\"%s\", str) == 1) {\n        char *start = str;\n        char *ptr = str;\n        while (*ptr != '\\0') ptr++;\n        printf(\"%ld\", ptr - start);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 7: Recursion and Functions (+7 -> total 8)
  // ----------------------------------------------------
  {
    key: "cs_084_recursive_factorial",
    name: "Factorial Calculation Using Recursion",
    intentLabel: "factorial_using_recursion",
    category: "Recursion and Functions",
    language: "c",
    description: "Compute the factorial of a given number n using a recursive function.",
    evaluation: {
      testcases: [
        { input: "5\n", expected: "120" },
        { input: "0\n", expected: "1" },
        { input: "6\n", expected: "720" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nlong long fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        printf(\"%lld\", fact(n));\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_085_recursive_gcd",
    name: "Greatest Common Divisor Using Recursion",
    intentLabel: "gcd_using_recursion",
    category: "Recursion and Functions",
    language: "c",
    description: "Calculate the GCD of two numbers a and b using the recursive Euclidean algorithm.",
    evaluation: {
      testcases: [
        { input: "48 18\n", expected: "6" },
        { input: "101 103\n", expected: "1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint gcd(int a, int b) {\n    if (b == 0) return a;\n    return gcd(b, a % b);\n}\nint main() {\n    int a, b;\n    if (scanf(\"%d %d\", &a, &b) == 2) {\n        printf(\"%d\", gcd(a, b));\n    }\n    return 0;\n}",
      timeComplexity: "O(log(min(a,b)))",
      spaceComplexity: "O(log(min(a,b)))"
    }
  },
  {
    key: "cs_086_recursive_power",
    name: "Calculate Power of a Number Using Recursion",
    intentLabel: "calculate_power_recursion",
    category: "Recursion and Functions",
    language: "c",
    description: "Calculate base raised to the power exp (base^exp) using recursion.",
    evaluation: {
      testcases: [
        { input: "2 5\n", expected: "32" },
        { input: "5 3\n", expected: "125" },
        { input: "10 0\n", expected: "1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nlong long power(int base, int exp) {\n    if (exp == 0) return 1;\n    return base * power(base, exp - 1);\n}\nint main() {\n    int b, e;\n    if (scanf(\"%d %d\", &b, &e) == 2) {\n        printf(\"%lld\", power(b, e));\n    }\n    return 0;\n}",
      timeComplexity: "O(exp)",
      spaceComplexity: "O(exp)"
    }
  },
  {
    key: "cs_087_tower_of_hanoi",
    name: "Tower of Hanoi Puzzle",
    intentLabel: "tower_of_hanoi",
    category: "Recursion and Functions",
    language: "c",
    description: "Print step-by-step moves to solve Tower of Hanoi puzzle with n disks from source A to destination C via auxiliary B in format: Move disk x from A to C.",
    evaluation: {
      testcases: [
        { input: "2\n", expected: "Move disk 1 from A to B\nMove disk 2 from A to C\nMove disk 1 from B to C" },
        { input: "1\n", expected: "Move disk 1 from A to C" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nvoid hanoi(int n, char from, char to, char aux) {\n    if (n == 1) {\n        printf(\"Move disk 1 from %c to %c\", from, to);\n        return;\n    }\n    hanoi(n - 1, from, aux, to);\n    printf(\"\\nMove disk %d from %c to %c\\n\", n, from, to);\n    hanoi(n - 1, aux, to, from);\n}\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        hanoi(n, 'A', 'C', 'B');\n    }\n    return 0;\n}",
      timeComplexity: "O(2^n)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_088_recursive_sum_digits",
    name: "Sum of Digits of a Number Using Recursion",
    intentLabel: "sum_of_digits_recursion",
    category: "Recursion and Functions",
    language: "c",
    description: "Find the sum of all digits of a number n using recursion.",
    evaluation: {
      testcases: [
        { input: "1234\n", expected: "10" },
        { input: "987\n", expected: "24" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint sumDigits(int n) {\n    if (n == 0) return 0;\n    return (n % 10) + sumDigits(n / 10);\n}\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        printf(\"%d\", sumDigits(n));\n    }\n    return 0;\n}",
      timeComplexity: "O(log10 n)",
      spaceComplexity: "O(log10 n)"
    }
  },
  {
    key: "cs_089_recursive_binary_search",
    name: "Recursive Binary Search",
    intentLabel: "binary_search_recursion",
    category: "Recursion and Functions",
    language: "c",
    description: "Find target element in sorted array using recursive binary search. Return 1-based index or -1.",
    evaluation: {
      testcases: [
        { input: "5\n2 4 6 8 10\n8\n", expected: "4" },
        { input: "5\n2 4 6 8 10\n5\n", expected: "-1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint bsearchRec(int a[], int l, int r, int x) {\n    if (l > r) return -1;\n    int mid = l + (r - l) / 2;\n    if (a[mid] == x) return mid + 1;\n    if (a[mid] > x) return bsearchRec(a, l, mid - 1, x);\n    return bsearchRec(a, mid + 1, r, x);\n}\nint main() {\n    int n, x, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        scanf(\"%d\", &x);\n        printf(\"%d\", bsearchRec(a, 0, n - 1, x));\n    }\n    return 0;\n}",
      timeComplexity: "O(log n)",
      spaceComplexity: "O(log n)"
    }
  },
  {
    key: "cs_090_recursive_string_reverse",
    name: "Reverse a String Using Recursion",
    intentLabel: "reverse_string_recursion",
    category: "Recursion and Functions",
    language: "c",
    description: "Print a string in reverse order using a recursive character function.",
    evaluation: {
      testcases: [
        { input: "abcd\n", expected: "dcba" },
        { input: "hello\n", expected: "olleh" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nvoid revStr(char *str) {\n    if (*str == '\\0') return;\n    revStr(str + 1);\n    putchar(*str);\n}\nint main() {\n    char s[100];\n    if (scanf(\"%s\", s) == 1) {\n        revStr(s);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },

  // ----------------------------------------------------
  // Domain 8: Data Structures (+5 -> total 10)
  // ----------------------------------------------------
  {
    key: "cs_091_reverse_linked_list",
    name: "Reverse a Singly Linked List",
    intentLabel: "reverse_linked_list",
    category: "Data Structures",
    language: "c",
    description: "Reverse a singly linked list of n integer values and print the reversed values separated by space.",
    evaluation: {
      testcases: [
        { input: "4\n1 2 3 4\n", expected: "4 3 2 1" },
        { input: "3\n10 20 30\n", expected: "30 20 10" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <stdlib.h>\nstruct Node {\n    int data;\n    struct Node* next;\n};\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        struct Node *head = NULL, *prev = NULL, *curr = NULL;\n        for (int i = 0; i < n; i++) {\n            struct Node *newNode = (struct Node*)malloc(sizeof(struct Node));\n            scanf(\"%d\", &newNode->data);\n            newNode->next = NULL;\n            if (!head) head = newNode;\n            else {\n                struct Node* temp = head;\n                while (temp->next) temp = temp->next;\n                temp->next = newNode;\n            }\n        }\n        curr = head;\n        while (curr) {\n            struct Node* next = curr->next;\n            curr->next = prev;\n            prev = curr;\n            curr = next;\n        }\n        head = prev;\n        curr = head;\n        while (curr) {\n            printf(\"%d\", curr->data);\n            if (curr->next) printf(\" \");\n            curr = curr->next;\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_092_circular_queue",
    name: "Circular Queue Implementation Using Array",
    intentLabel: "circular_queue_operations",
    category: "Data Structures",
    language: "c",
    description: "Implement a fixed size circular queue. Read operations (1 = enqueue x, 2 = dequeue) and print dequeued items separated by space.",
    evaluation: {
      testcases: [
        { input: "3 1 10 1 20 2 1 30 2\n", expected: "10 20" },
        { input: "2 1 5 2 1 9 2\n", expected: "5 9" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int capacity, ops;\n    if (scanf(\"%d %d\", &capacity, &ops) >= 1) {\n        int q[100];\n        int front = -1, rear = -1;\n        int firstPrint = 1;\n        for (int i = 0; i < ops; i++) {\n            int type;\n            scanf(\"%d\", &type);\n            if (type == 1) {\n                int val; scanf(\"%d\", &val);\n                if ((front == 0 && rear == capacity - 1) || (rear == (front - 1) % (capacity - 1))) {\n                    // Full\n                } else if (front == -1) {\n                    front = rear = 0;\n                    q[rear] = val;\n                } else if (rear == capacity - 1 && front != 0) {\n                    rear = 0;\n                    q[rear] = val;\n                } else {\n                    rear++;\n                    q[rear] = val;\n                }\n            } else if (type == 2) {\n                if (front != -1) {\n                    int data = q[front];\n                    if (!firstPrint) printf(\" \");\n                    printf(\"%d\", data);\n                    firstPrint = 0;\n                    if (front == rear) front = rear = -1;\n                    else if (front == capacity - 1) front = 0;\n                    else front++;\n                }\n            }\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(ops)",
      spaceComplexity: "O(capacity)"
    }
  },
  {
    key: "cs_093_doubly_linked_list",
    name: "Doubly Linked List Insertion and Traversal",
    intentLabel: "doubly_linked_list_operations",
    category: "Data Structures",
    language: "c",
    description: "Insert n nodes into a doubly linked list and print the elements in reverse order using the prev pointers.",
    evaluation: {
      testcases: [
        { input: "4\n1 2 3 4\n", expected: "4 3 2 1" },
        { input: "3\n10 20 30\n", expected: "30 20 10" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <stdlib.h>\nstruct DNode {\n    int val;\n    struct DNode *prev, *next;\n};\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        struct DNode *head = NULL, *tail = NULL;\n        for (int i = 0; i < n; i++) {\n            int x; scanf(\"%d\", &x);\n            struct DNode *node = (struct DNode*)malloc(sizeof(struct DNode));\n            node->val = x; node->next = NULL; node->prev = tail;\n            if (tail) tail->next = node;\n            else head = node;\n            tail = node;\n        }\n        struct DNode *curr = tail;\n        while (curr) {\n            printf(\"%d\", curr->val);\n            if (curr->prev) printf(\" \");\n            curr = curr->prev;\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_094_binary_search_tree_search",
    name: "Binary Search Tree Insert and Search",
    intentLabel: "bst_search_and_insert",
    category: "Data Structures",
    language: "c",
    description: "Insert n elements into a Binary Search Tree (BST) and search for a target key. Print 'Found' or 'Not Found'.",
    evaluation: {
      testcases: [
        { input: "5\n50 30 70 20 40\n40\n", expected: "Found" },
        { input: "5\n50 30 70 20 40\n90\n", expected: "Not Found" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <stdlib.h>\nstruct BSTNode {\n    int key;\n    struct BSTNode *left, *right;\n};\nstruct BSTNode* insert(struct BSTNode* node, int key) {\n    if (!node) {\n        struct BSTNode* temp = (struct BSTNode*)malloc(sizeof(struct BSTNode));\n        temp->key = key; temp->left = temp->right = NULL;\n        return temp;\n    }\n    if (key < node->key) node->left = insert(node->left, key);\n    else if (key > node->key) node->right = insert(node->right, key);\n    return node;\n}\nint search(struct BSTNode* root, int key) {\n    if (!root) return 0;\n    if (root->key == key) return 1;\n    if (key < root->key) return search(root->left, key);\n    return search(root->right, key);\n}\nint main() {\n    int n, key;\n    if (scanf(\"%d\", &n) == 1) {\n        struct BSTNode* root = NULL;\n        for (int i = 0; i < n; i++) {\n            int x; scanf(\"%d\", &x);\n            root = insert(root, x);\n        }\n        scanf(\"%d\", &key);\n        if (search(root, key)) printf(\"Found\");\n        else printf(\"Not Found\");\n    }\n    return 0;\n}",
      timeComplexity: "O(h)",
      spaceComplexity: "O(n)"
    }
  },
  {
    key: "cs_095_postorder_traversal",
    name: "Postorder Traversal of Binary Tree",
    intentLabel: "postorder_tree_traversal",
    category: "Data Structures",
    language: "c",
    description: "Construct a binary search tree from n keys and print its postorder traversal (Left, Right, Root) separated by space.",
    evaluation: {
      testcases: [
        { input: "3\n2 1 3\n", expected: "1 3 2" },
        { input: "5\n4 2 5 1 3\n", expected: "1 3 2 5 4" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <stdlib.h>\nstruct TNode {\n    int val;\n    struct TNode *left, *right;\n};\nstruct TNode* insert(struct TNode* root, int val) {\n    if (!root) {\n        struct TNode* n = (struct TNode*)malloc(sizeof(struct TNode));\n        n->val = val; n->left = n->right = NULL;\n        return n;\n    }\n    if (val < root->val) root->left = insert(root->left, val);\n    else root->right = insert(root->right, val);\n    return root;\n}\nint first = 1;\nvoid postorder(struct TNode* root) {\n    if (!root) return;\n    postorder(root->left);\n    postorder(root->right);\n    if (!first) printf(\" \");\n    printf(\"%d\", root->val);\n    first = 0;\n}\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        struct TNode* root = NULL;\n        for (int i = 0; i < n; i++) {\n            int x; scanf(\"%d\", &x);\n            root = insert(root, x);\n        }\n        postorder(root);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)"
    }
  },

  // ----------------------------------------------------
  // Domain 9: Matrix Operations (+3 -> total 5)
  // ----------------------------------------------------
  {
    key: "cs_096_transpose_matrix",
    name: "Transpose of a Matrix",
    intentLabel: "transpose_matrix",
    category: "Matrix Operations",
    language: "c",
    description: "Find and print the transpose of an r x c matrix (rows become columns).",
    evaluation: {
      testcases: [
        { input: "2 3\n1 2 3\n4 5 6\n", expected: "1 4\n2 5\n3 6" },
        { input: "2 2\n1 2\n3 4\n", expected: "1 3\n2 4" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int r, c, mat[50][50];\n    if (scanf(\"%d %d\", &r, &c) == 2) {\n        for (int i = 0; i < r; i++)\n            for (int j = 0; j < c; j++)\n                scanf(\"%d\", &mat[i][j]);\n        for (int j = 0; j < c; j++) {\n            for (int i = 0; i < r; i++) {\n                printf(\"%d\", mat[i][j]);\n                if (i < r - 1) printf(\" \");\n            }\n            if (j < c - 1) printf(\"\\n\");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(r * c)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_097_diagonal_sum_matrix",
    name: "Sum of Principal and Secondary Diagonals",
    intentLabel: "matrix_diagonal_sum",
    category: "Matrix Operations",
    language: "c",
    description: "Calculate and print the sum of main diagonal elements and secondary diagonal elements of an n x n square matrix.",
    evaluation: {
      testcases: [
        { input: "3\n1 2 3\n4 5 6\n7 8 9\n", expected: "15 15" },
        { input: "2\n1 2\n3 4\n", expected: "5 5" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[50][50];\n    if (scanf(\"%d\", &n) == 1) {\n        int mainDiag = 0, secDiag = 0;\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                scanf(\"%d\", &a[i][j]);\n                if (i == j) mainDiag += a[i][j];\n                if (i + j == n - 1) secDiag += a[i][j];\n            }\n        }\n        printf(\"%d %d\", mainDiag, secDiag);\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_098_symmetric_matrix",
    name: "Check Symmetric Matrix",
    intentLabel: "check_symmetric_matrix",
    category: "Matrix Operations",
    language: "c",
    description: "Determine whether an n x n square matrix is symmetric (equal to its transpose). Print 'Symmetric' or 'Not Symmetric'.",
    evaluation: {
      testcases: [
        { input: "3\n1 2 3\n2 4 5\n3 5 6\n", expected: "Symmetric" },
        { input: "2\n1 2\n3 4\n", expected: "Not Symmetric" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[50][50];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++)\n            for (int j = 0; j < n; j++)\n                scanf(\"%d\", &a[i][j]);\n        int isSym = 1;\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                if (a[i][j] != a[j][i]) { isSym = 0; break; }\n            }\n            if (!isSym) break;\n        }\n        if (isSym) printf(\"Symmetric\");\n        else printf(\"Not Symmetric\");\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 10: File Handling (+1 -> total 5)
  // ----------------------------------------------------
  {
    key: "cs_099_append_to_file",
    name: "Append Content to an Existing File",
    intentLabel: "append_file",
    category: "File Handling",
    language: "c",
    description: "Append a user-supplied text string to an existing text file named data.txt using file open mode 'a'.",
    evaluation: {
      testcases: [
        { input: "data.txt\nappended_text\n", expected: "Appended Successfully" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    char fname[50], text[100];\n    if (scanf(\"%s %s\", fname, text) == 2) {\n        FILE *fp = fopen(fname, \"a\");\n        if (fp != NULL) {\n            fprintf(fp, \"%s\\n\", text);\n            fclose(fp);\n            printf(\"Appended Successfully\");\n        } else {\n            printf(\"File Error\");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 11: Bit Manipulation (+3 -> total 5)
  // ----------------------------------------------------
  {
    key: "cs_100_count_set_bits",
    name: "Count Number of Set Bits",
    intentLabel: "count_set_bits",
    category: "Bit Manipulation",
    language: "c",
    description: "Count the number of 1s (set bits / Hamming weight) in the binary representation of an integer using Brian Kernighan's algorithm.",
    evaluation: {
      testcases: [
        { input: "9\n", expected: "2" },
        { input: "15\n", expected: "4" },
        { input: "0\n", expected: "0" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        int count = 0;\n        while (n > 0) {\n            n = n & (n - 1);\n            count++;\n        }\n        printf(\"%d\", count);\n    }\n    return 0;\n}",
      timeComplexity: "O(k)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_101_check_odd_even_bitwise",
    name: "Check Even or Odd Using Bitwise AND",
    intentLabel: "bitwise_even_odd",
    category: "Bit Manipulation",
    language: "c",
    description: "Check whether a given integer is even or odd using the bitwise AND operator (& 1). Print 'Even' or 'Odd'.",
    evaluation: {
      testcases: [
        { input: "4\n", expected: "Even" },
        { input: "7\n", expected: "Odd" },
        { input: "0\n", expected: "Even" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n;\n    if (scanf(\"%d\", &n) == 1) {\n        if ((n & 1) == 0) printf(\"Even\");\n        else printf(\"Odd\");\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_102_swap_bits_xor",
    name: "Swap Two Numbers Using XOR Without Temp Variable",
    intentLabel: "swap_numbers_bitwise_xor",
    category: "Bit Manipulation",
    language: "c",
    description: "Swap two integer variables using bitwise XOR operator without using any temporary third variable.",
    evaluation: {
      testcases: [
        { input: "5 9\n", expected: "9 5" },
        { input: "100 200\n", expected: "200 100" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int a, b;\n    if (scanf(\"%d %d\", &a, &b) == 2) {\n        a = a ^ b;\n        b = a ^ b;\n        a = a ^ b;\n        printf(\"%d %d\", a, b);\n    }\n    return 0;\n}",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)"
    }
  },

  // ----------------------------------------------------
  // Domain 12: Miscellaneous Algorithms (+5 -> total 5)
  // ----------------------------------------------------
  {
    key: "cs_103_kadanes_algorithm",
    name: "Maximum Subarray Sum (Kadane's Algorithm)",
    intentLabel: "kadanes_algorithm",
    category: "Miscellaneous Algorithms",
    language: "c",
    description: "Find the maximum sum of a contiguous subarray in an array of n integers using Kadane's algorithm.",
    evaluation: {
      testcases: [
        { input: "8\n-2 -3 4 -1 -2 1 5 -3\n", expected: "7" },
        { input: "4\n-1 -2 -3 -4\n", expected: "-1" },
        { input: "5\n1 2 3 4 5\n", expected: "15" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int maxSoFar = a[0], currMax = a[0];\n        for (int i = 1; i < n; i++) {\n            currMax = (a[i] > currMax + a[i]) ? a[i] : currMax + a[i];\n            if (currMax > maxSoFar) maxSoFar = currMax;\n        }\n        printf(\"%d\", maxSoFar);\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_104_two_sum",
    name: "Two Sum Problem",
    intentLabel: "two_sum",
    category: "Miscellaneous Algorithms",
    language: "c",
    description: "Given an array of n integers and a target sum, find the 1-based indices of two distinct elements that add up to target. Print indices separated by space, or -1 if none found.",
    evaluation: {
      testcases: [
        { input: "4\n2 7 11 15\n9\n", expected: "1 2" },
        { input: "3\n3 2 4\n6\n", expected: "2 3" },
        { input: "3\n1 2 3\n10\n", expected: "-1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, target, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        scanf(\"%d\", &target);\n        for (int i = 0; i < n; i++) {\n            for (int j = i + 1; j < n; j++) {\n                if (a[i] + a[j] == target) {\n                    printf(\"%d %d\", i + 1, j + 1);\n                    return 0;\n                }\n            }\n        }\n        printf(\"-1\");\n    }\n    return 0;\n}",
      timeComplexity: "O(n^2)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_105_run_length_encoding",
    name: "String Compression / Run Length Encoding",
    intentLabel: "run_length_encoding",
    category: "Miscellaneous Algorithms",
    language: "c",
    description: "Perform basic string compression using the counts of repeated characters (e.g., 'aabcccccaaa' -> 'a2b1c5a3').",
    evaluation: {
      testcases: [
        { input: "aabcccccaaa\n", expected: "a2b1c5a3" },
        { input: "wwwwaaadexxxxxx\n", expected: "w4a3d1e1x6" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\n#include <string.h>\nint main() {\n    char s[100];\n    if (scanf(\"%s\", s) == 1) {\n        int len = strlen(s);\n        for (int i = 0; i < len; i++) {\n            int count = 1;\n            while (i < len - 1 && s[i] == s[i + 1]) {\n                count++;\n                i++;\n            }\n            printf(\"%c%d\", s[i], count);\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_106_majority_element",
    name: "Majority Element (Boyer-Moore Voting)",
    intentLabel: "majority_element",
    category: "Miscellaneous Algorithms",
    language: "c",
    description: "Find the majority element in an array of size n (an element that appears more than n/2 times) using Boyer-Moore Voting Algorithm. Print -1 if no majority element exists.",
    evaluation: {
      testcases: [
        { input: "7\n2 2 1 1 1 2 2\n", expected: "2" },
        { input: "3\n3 2 3\n", expected: "3" },
        { input: "4\n1 2 3 4\n", expected: "-1" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int candidate = a[0], count = 1;\n        for (int i = 1; i < n; i++) {\n            if (count == 0) {\n                candidate = a[i];\n                count = 1;\n            } else if (a[i] == candidate) count++;\n            else count--;\n        }\n        int freq = 0;\n        for (int i = 0; i < n; i++) {\n            if (a[i] == candidate) freq++;\n        }\n        if (freq > n / 2) printf(\"%d\", candidate);\n        else printf(\"-1\");\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  },
  {
    key: "cs_107_dutch_national_flag",
    name: "Sort Array of 0s, 1s, and 2s (Dutch National Flag)",
    intentLabel: "dutch_national_flag",
    category: "Miscellaneous Algorithms",
    language: "c",
    description: "Sort an array consisting only of 0s, 1s, and 2s in linear time O(n) and constant space O(1) using Dutch National Flag algorithm.",
    evaluation: {
      testcases: [
        { input: "6\n0 1 2 0 1 2\n", expected: "0 0 1 1 2 2" },
        { input: "5\n2 0 2 1 1\n", expected: "0 1 1 2 2" }
      ]
    },
    optimalSolution: {
      code: "#include <stdio.h>\nvoid swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }\nint main() {\n    int n, a[100];\n    if (scanf(\"%d\", &n) == 1) {\n        for (int i = 0; i < n; i++) scanf(\"%d\", &a[i]);\n        int low = 0, mid = 0, high = n - 1;\n        while (mid <= high) {\n            if (a[mid] == 0) {\n                swap(&a[low], &a[mid]);\n                low++; mid++;\n            } else if (a[mid] == 1) {\n                mid++;\n            } else {\n                swap(&a[mid], &a[high]);\n                high--;\n            }\n        }\n        for (int i = 0; i < n; i++) {\n            printf(\"%d\", a[i]);\n            if (i < n - 1) printf(\" \");\n        }\n    }\n    return 0;\n}",
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)"
    }
  }
];

const totalCombined = [...cleanedExisting, ...newProblems];
console.log(`Total combined problems: ${totalCombined.length}`);

// Validation
const keySet = new Set();
const intentSet = new Set();
const categoryCounts = {};

totalCombined.forEach((p, idx) => {
  if (keySet.has(p.key)) {
    console.error(`Duplicate key at #${idx}: ${p.key}`);
  }
  keySet.add(p.key);

  if (intentSet.has(p.intentLabel)) {
    console.error(`Duplicate intentLabel at #${idx}: ${p.intentLabel}`);
  }
  intentSet.add(p.intentLabel);

  categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
});

console.log(`Unique Keys: ${keySet.size}`);
console.log(`Unique Intent Labels: ${intentSet.size}`);
console.log("Category counts:", categoryCounts);

// Write to problems.json
fs.writeFileSync(problemsPath, JSON.stringify(totalCombined, null, 2), "utf-8");
console.log(`Successfully wrote ${totalCombined.length} problems to ${problemsPath}`);
