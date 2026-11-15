// scripts/build_intent_map.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const problemsPath = path.resolve(__dirname, "../database/seeds/problems.json");
const problems = JSON.parse(fs.readFileSync(problemsPath, "utf-8"));

// Rich synonyms and common LLM outputs for all 100 intents
const phraseLibrary = {
  find_max: [
    "find_max", "greatest of three", "maximum of three", "largest of three numbers",
    "max of three numbers", "find_largest_number", "greatest of three numbers",
    "max of three", "maximum of three numbers", "largest of three"
  ],
  calculate_sum_of_numbers: [
    "calculate_sum_of_numbers", "sum of n natural numbers", "arithmetic series sum",
    "sum from 1 to n", "calculate_sum_of_natural_numbers", "sum of natural numbers",
    "sum of first n numbers", "sum of n numbers", "sum of first n natural numbers",
    "calculate sum of n natural numbers", "sum of natural numbers from 1 to n"
  ],
  calculate_gross_salary: [
    "calculate_gross_salary", "gross salary", "salary calculation", "hra da salary",
    "basic salary calculation", "calculate_gross_income", "gross salary calculation",
    "calculate gross salary based on basic salary"
  ],
  compare_numbers: [
    "compare_numbers", "compare two numbers", "greater smaller equal", "compare and parity",
    "compare odd even", "compare_and_classify_numbers", "compare two numbers and determine odd or even",
    "compare two numbers and check parity", "compare two numbers and find parity"
  ],
  percentage_classification: [
    "percentage_classification", "calculate percentage", "average marks", "classify result",
    "grade system", "marks classification", "student result classification",
    "calculate average and classify", "calculate average and grade", "student marks and grade",
    "calculate student result and percentage"
  ],
  print_multiples_of_five: [
    "print_multiples_of_five", "multiples of 5", "print multiples of 5",
    "multiples of 5 using do while loop", "print multiples of five", "do while multiples of 5"
  ],
  calculate_sum: [
    "calculate_sum", "addition", "add two numbers", "sum of two numbers",
    "user defined function addition", "addition using user defined function",
    "sum of two numbers using function", "add two integers"
  ],
  generate_fibonacci_series: [
    "generate_fibonacci_series", "fibonacci", "fibonacci series", "recursive fibonacci",
    "fibonacci sequence", "fibonacci series using recursion", "generate fibonacci", "fibonacci numbers"
  ],
  bubble_sort: [
    "bubble_sort", "sort array", "ascending order sort", "bubble sort",
    "sort array in ascending order", "bubble sort algorithm", "sort array ascending"
  ],
  palindrome: [
    "palindrome", "string palindrome", "check palindrome string", "string palindrome check",
    "check if string is palindrome", "palindrome string"
  ],
  sort_students_by_total_marks: [
    "sort_students_by_total_marks", "student marks sorting", "structure sorting",
    "student structure total marks sorting", "sort students by marks", "sort student structures by total marks",
    "sort students by total marks"
  ],
  modify_variable_using_pointer: [
    "modify_variable_using_pointer", "pointer variable", "pointer access",
    "pointer variable operations", "modify variable using pointer", "pointer modification",
    "modify variable value using pointer", "dereference pointer to modify variable"
  ],
  reverse_number: [
    "reverse_number", "reverse digits", "reverse integer", "reverse a number",
    "reverse a given number", "reverse number digits"
  ],
  check_prime_number: [
    "check_prime_number", "prime number", "check prime", "prime check",
    "check prime number", "is prime", "check if number is prime", "prime number check"
  ],
  check_armstrong_number: [
    "check_armstrong_number", "armstrong number", "check armstrong",
    "armstrong number check", "check if number is armstrong", "is armstrong number"
  ],
  sum_of_digits: [
    "sum_of_digits", "digit sum", "sum of digits of number", "sum of digits",
    "calculate sum of digits", "sum of digits of a number"
  ],
  check_palindrome: [
    "check_palindrome", "palindrome number", "check number palindrome",
    "palindrome number check", "check if number is palindrome", "is palindrome number"
  ],
  swap_two_numbers: [
    "swap_two_numbers", "swap numbers", "swap two integers", "swap two numbers using third variable"
  ],
  find_largest_element: [
    "find_largest_element", "largest element array", "max element array",
    "largest element in array", "find largest element in array", "maximum element in array", "find max in array"
  ],
  find_smallest_element: [
    "find_smallest_element", "smallest element array", "min element array",
    "smallest element in array", "find smallest element in array", "minimum element in array", "find min in array"
  ],
  linear_search: [
    "linear_search", "linear search", "search element in array", "linear search in array",
    "linear search algorithm", "find element in array linearly"
  ],
  count_vowels: [
    "count_vowels", "count vowels", "vowel count", "count vowels in string",
    "count number of vowels", "count vowels in a string"
  ],
  stack_operations: [
    "stack_operations", "stack using array", "push pop stack", "stack push pop",
    "stack implementation using array", "array based stack"
  ],
  queue_array: [
    "queue_array", "queue using array", "enqueue dequeue", "queue enqueue dequeue",
    "queue implementation using array", "linear queue"
  ],
  insert_node_at_position: [
    "insert_node_at_position", "insert linked list", "insert node", "insert in linked list",
    "insert node in linked list", "linked list insertion"
  ],
  delete_node_from_linked_list: [
    "delete_node_from_linked_list", "delete linked list node", "remove node linked list",
    "delete from linked list", "delete node in linked list", "linked list deletion"
  ],
  binary_tree_traversal: [
    "binary_tree_traversal", "inorder traversal", "tree traversal", "inorder traversal of binary tree",
    "binary tree inorder traversal", "inorder tree traversal"
  ],
  matrix_addition: [
    "matrix_addition", "add matrices", "matrix addition", "add two matrices",
    "addition of two matrices", "matrix add"
  ],
  matrix_multiplication: [
    "matrix_multiplication", "multiply matrices", "matrix multiplication",
    "multiply two matrices", "multiplication of two matrices", "matrix multiply"
  ],
  reverse_string: [
    "reverse_string", "reverse string", "string reverse", "reverse a string",
    "reverse a given string"
  ],
  string_comparison: [
    "string_comparison", "compare strings", "string compare", "compare two strings",
    "check if two strings are equal"
  ],
  string_copy: [
    "string_copy", "copy string", "string copy", "copy one string to another"
  ],
  count_words: [
    "count_words", "count words", "word count", "count words in string",
    "count number of words in string"
  ],
  remove_whitespace: [
    "remove_whitespace", "remove spaces", "remove spaces from string",
    "remove whitespace from string", "remove all spaces"
  ],
  character_frequency: [
    "character_frequency", "char frequency", "character count",
    "character frequency in string", "frequency of characters in string", "count frequency of each character"
  ],
  read_file: [
    "read_file", "file read", "read from file", "read contents from file", "display file contents"
  ],
  read_and_write_file: [
    "read_and_write_file", "write file", "file write", "write to file",
    "write data to file", "file input output"
  ],
  file_copy: [
    "file_copy", "copy file", "file copy", "copy contents of one file to another"
  ],
  count_newlines: [
    "count_newlines", "count lines", "line count file", "count lines in file",
    "count number of lines in a file"
  ],
  bitwise_and: [
    "bitwise_and", "bitwise and", "bitwise and operation", "perform bitwise and"
  ],
  check_power_of_two: [
    "check_power_of_two", "power of 2", "check power of two", "check power of 2",
    "check if a number is a power of two", "is power of two"
  ],
  print_pyramid: [
    "print_pyramid", "star pattern", "star patterns", "pyramid pattern",
    "star pyramid", "print star pyramid"
  ],
  print_pyramid_pattern: [
    "print_pyramid_pattern", "number pattern", "number patterns",
    "pyramid number pattern", "number pyramid", "print number pyramid"
  ],
  calculate_simple_interest: [
    "calculate_simple_interest", "simple interest", "calculate simple interest",
    "find simple interest", "simple interest calculation"
  ],
  convert_temperature: [
    "convert_temperature", "temperature conversion", "celsius to fahrenheit",
    "temperature converter", "convert celsius to fahrenheit"
  ],
  check_leap_year: [
    "check_leap_year", "leap year", "check leap year", "is leap year",
    "determine leap year", "check if year is leap year"
  ],
  check_vowel_or_consonant: [
    "check_vowel_or_consonant", "vowel or consonant", "check vowel consonant",
    "vowel consonant check", "check if character is vowel or consonant", "vowel or consonant character"
  ],
  solve_quadratic_equation: [
    "solve_quadratic_equation", "quadratic equation", "roots of quadratic equation",
    "nature of roots of quadratic equation", "find roots of quadratic equation"
  ],
  simple_calculator: [
    "simple_calculator", "calculator", "simple calculator switch",
    "basic calculator using switch", "calculator using switch case"
  ],
  calculate_gcd_lcm: [
    "calculate_gcd_lcm", "gcd and lcm", "gcd lcm", "greatest common divisor and least common multiple",
    "find gcd and lcm", "gcd and lcm of two numbers"
  ],
  check_perfect_number: [
    "check_perfect_number", "perfect number", "check perfect number",
    "is perfect number", "check if number is perfect number"
  ],
  calculate_factorial: [
    "calculate_factorial", "factorial", "factorial of a number", "find factorial",
    "calculate factorial of a number", "factorial using loop"
  ],
  check_strong_number: [
    "check_strong_number", "strong number", "check strong number",
    "krishnamurthy number", "check if number is strong number", "is strong number"
  ],
  find_prime_factors: [
    "find_prime_factors", "prime factors", "prime factors of a number",
    "find all prime factors", "prime factorization"
  ],
  generate_multiplication_table: [
    "generate_multiplication_table", "multiplication table", "table of a number",
    "print multiplication table", "generate table of number"
  ],
  print_floyds_triangle: [
    "print_floyds_triangle", "floyd's triangle", "floyds triangle", "floyd triangle",
    "print floyds triangle pattern", "floyd triangle pattern"
  ],
  print_pascals_triangle: [
    "print_pascals_triangle", "pascal's triangle", "pascals triangle", "pascal triangle",
    "print pascals triangle"
  ],
  collatz_sequence: [
    "collatz_sequence", "collatz conjecture", "hailstone sequence", "3n plus 1",
    "collatz conjecture sequence", "generate collatz sequence"
  ],
  binary_search: [
    "binary_search", "binary search", "binary search in sorted array",
    "binary search algorithm", "search element using binary search"
  ],
  selection_sort: [
    "selection_sort", "selection sort", "selection sort algorithm",
    "sort array using selection sort"
  ],
  insertion_sort: [
    "insertion_sort", "insertion sort", "insertion sort algorithm",
    "sort array using insertion sort"
  ],
  merge_two_sorted_arrays: [
    "merge_two_sorted_arrays", "merge sorted arrays", "merge two arrays",
    "merge two sorted arrays into one", "merge sorted arrays into single sorted array"
  ],
  remove_duplicates_from_array: [
    "remove_duplicates_from_array", "remove duplicates array",
    "remove duplicates from sorted array", "remove duplicate elements from array"
  ],
  find_second_largest: [
    "find_second_largest", "second largest", "second largest element in array",
    "find second largest element", "find second maximum element in array"
  ],
  rotate_array: [
    "rotate_array", "rotate array k steps", "array rotation",
    "rotate array by k positions", "rotate an array to the right"
  ],
  reverse_array: [
    "reverse_array", "reverse array", "reverse an array in place",
    "reverse elements of array in place", "reverse an array"
  ],
  calculate_string_length: [
    "calculate_string_length", "string length", "string length without strlen",
    "find length of string without strlen", "length of string"
  ],
  string_concatenation: [
    "string_concatenation", "concatenate strings", "string concatenation without strcat",
    "concatenate two strings without strcat", "combine two strings"
  ],
  toggle_case_string: [
    "toggle_case_string", "toggle case", "toggle case of each character in string",
    "toggle case of characters", "convert case of string"
  ],
  check_string_anagram: [
    "check_string_anagram", "anagram", "check anagram", "string anagram",
    "check if two strings are anagrams", "anagram check"
  ],
  swap_numbers_using_pointers: [
    "swap_numbers_using_pointers", "swap pointers", "swap using pointers",
    "swap two numbers using pointers", "swap two numbers using call by reference", "swap pointers function"
  ],
  sum_array_using_pointers: [
    "sum_array_using_pointers", "array sum pointers", "sum of array using pointers",
    "compute sum of array elements using pointer arithmetic", "sum array pointer arithmetic"
  ],
  complex_number_addition: [
    "complex_number_addition", "complex number addition", "complex numbers struct",
    "complex number addition using structures", "add two complex numbers using structure"
  ],
  employee_record_system: [
    "employee_record_system", "employee records structure", "employee details highest salary",
    "employee details and highest salary using structure", "highest salary employee structure"
  ],
  dynamic_array_allocation: [
    "dynamic_array_allocation", "dynamic memory allocation", "malloc array",
    "dynamic array malloc", "dynamic memory allocation for array using malloc"
  ],
  string_length_using_pointers: [
    "string_length_using_pointers", "string length pointer", "string length using pointers",
    "find string length using pointer navigation", "find string length by pointer subtraction"
  ],
  factorial_using_recursion: [
    "factorial_using_recursion", "recursive factorial", "factorial recursion",
    "factorial using recursion", "factorial calculation using recursion", "find factorial using recursive function"
  ],
  gcd_using_recursion: [
    "gcd_using_recursion", "recursive gcd", "gcd recursion", "gcd using recursion",
    "greatest common divisor using recursion", "recursive euclidean algorithm"
  ],
  calculate_power_recursion: [
    "calculate_power_recursion", "recursive power", "power recursion",
    "power using recursion", "calculate power of a number using recursion", "power function recursive"
  ],
  tower_of_hanoi: [
    "tower_of_hanoi", "tower of hanoi", "hanoi puzzle", "towers of hanoi",
    "tower of hanoi puzzle", "solve tower of hanoi"
  ],
  sum_of_digits_recursion: [
    "sum_of_digits_recursion", "recursive sum of digits", "sum of digits recursion",
    "sum of digits of a number using recursion", "find sum of digits using recursion"
  ],
  binary_search_recursion: [
    "binary_search_recursion", "recursive binary search", "binary search recursion",
    "binary search using recursion", "recursive binary search algorithm"
  ],
  reverse_string_recursion: [
    "reverse_string_recursion", "recursive reverse string", "reverse string recursion",
    "reverse a string using recursion", "reverse string using recursive function"
  ],
  reverse_linked_list: [
    "reverse_linked_list", "reverse linked list", "reverse singly linked list",
    "reverse a singly linked list", "invert linked list"
  ],
  circular_queue_operations: [
    "circular_queue_operations", "circular queue", "circular queue using array",
    "circular queue implementation using array", "circular queue enqueue dequeue"
  ],
  doubly_linked_list_operations: [
    "doubly_linked_list_operations", "doubly linked list", "doubly linked list operations",
    "doubly linked list insertion and traversal", "dll insertion and traversal"
  ],
  bst_search_and_insert: [
    "bst_search_and_insert", "bst search", "binary search tree search",
    "binary search tree insert and search", "bst insert and search", "binary search tree operations"
  ],
  postorder_tree_traversal: [
    "postorder_tree_traversal", "postorder traversal", "postorder tree traversal",
    "postorder traversal of binary tree", "binary tree postorder traversal"
  ],
  transpose_matrix: [
    "transpose_matrix", "transpose matrix", "matrix transpose",
    "transpose of a matrix", "find transpose of a matrix"
  ],
  matrix_diagonal_sum: [
    "matrix_diagonal_sum", "diagonal sum matrix", "matrix diagonal sum",
    "sum of principal and secondary diagonals", "sum of matrix diagonals", "matrix diagonal elements sum"
  ],
  check_symmetric_matrix: [
    "check_symmetric_matrix", "symmetric matrix", "check symmetric matrix",
    "check if matrix is symmetric", "is symmetric matrix"
  ],
  append_file: [
    "append_file", "append to file", "file append", "append content to an existing file",
    "append text to file"
  ],
  count_set_bits: [
    "count_set_bits", "count set bits", "hamming weight", "number of set bits",
    "count number of set bits", "count 1s in binary", "count set bits in an integer"
  ],
  bitwise_even_odd: [
    "bitwise_even_odd", "bitwise odd even", "bitwise even odd",
    "check odd even bitwise", "check even or odd using bitwise and", "even or odd bitwise"
  ],
  swap_numbers_bitwise_xor: [
    "swap_numbers_bitwise_xor", "swap xor", "swap numbers using xor",
    "swap without temp", "swap two numbers using xor without temp variable", "xor swap"
  ],
  kadanes_algorithm: [
    "kadanes_algorithm", "kadane algorithm", "maximum subarray sum",
    "kadanes algorithm", "max subarray sum kadane", "maximum contiguous subarray sum"
  ],
  two_sum: [
    "two_sum", "two sum", "two sum problem", "find two numbers that add up to target"
  ],
  run_length_encoding: [
    "run_length_encoding", "run length encoding", "string compression",
    "run length compression", "compress string using run length encoding"
  ],
  majority_element: [
    "majority_element", "majority element", "boyer moore voting algorithm",
    "find majority element", "boyer moore majority element"
  ],
  dutch_national_flag: [
    "dutch_national_flag", "dutch national flag", "sort 0 1 2",
    "sort 0s 1s 2s", "sort array of 0s 1s and 2s", "dutch national flag algorithm"
  ]
};

const intentMap = {};

problems.forEach(p => {
  const intent = p.intentLabel;
  const namePhrase = p.name.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  const naturalIntent = intent.replace(/_/g, " ").trim();

  const predefined = phraseLibrary[intent] || [];
  const uniquePhrases = Array.from(new Set([
    intent,
    naturalIntent,
    namePhrase,
    ...predefined
  ]));

  intentMap[intent] = uniquePhrases;
});

const fileContent = `// ai-engine/src/intent/intentMap.js
// Classification dictionary mapping intent labels to natural language algorithmic phrases

export const intentMap = ${JSON.stringify(intentMap, null, 2)};

export function normalizeIntent(aiIntent) {
  if (!aiIntent) return "unknown";

  const clean = aiIntent
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();

  const words = clean.split(/\\s+/);

  let bestIntent = "unknown";
  let maxScore = 0;

  for (const [intent, phrases] of Object.entries(intentMap)) {
    let score = 0;

    const intentWords = intent.split("_");

    // Exact phrase match -> immediate return
    for (let phrase of phrases) {
      const normalizedPhrase = phrase
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/[^a-z0-9 ]/g, "")
        .trim();

      if (clean === normalizedPhrase) {
        return intent;
      }

      if (clean.includes(normalizedPhrase) || normalizedPhrase.includes(clean)) {
        score += 5;
      }
    }

    // Significant keyword overlap match
    const significantWords = words.filter(w => w.length > 2 && !['and', 'the', 'for', 'with', 'using', 'from', 'two', 'number', 'numbers'].includes(w));
    const significantIntentWords = intentWords.filter(w => w.length > 2 && !['and', 'the', 'for', 'with', 'using', 'from', 'two', 'number', 'numbers'].includes(w));

    if (significantIntentWords.length > 0) {
      const matchCount = significantWords.filter(w => significantIntentWords.includes(w)).length;
      if (matchCount / significantIntentWords.length >= 0.6) {
        score += 5;
      }
    }

    // Keyword match
    for (let w of words) {
      if (w.length > 2 && intentWords.includes(w)) {
        score += 1;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestIntent = intent;
    }
  }

  // Strict threshold
  if (maxScore >= 5) {
    return bestIntent;
  }

  return "unknown";
}
`;

const outputPath = path.resolve(__dirname, "../ai-engine/src/intent/intentMap.js");
fs.writeFileSync(outputPath, fileContent, "utf-8");
console.log(`Successfully generated intentMap with ${Object.keys(intentMap).length} intents in ${outputPath}`);
