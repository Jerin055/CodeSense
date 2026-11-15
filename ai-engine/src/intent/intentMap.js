//backend/utils/intentMap.js
export const intentMap = {

  // 🔢 BASIC
  find_max: [
    "find_max",
    "greatest of three",
    "maximum of three",
    "largest of three numbers",
    "max of three numbers",
    "find_largest_number"
  ],

  calculate_sum_of_numbers: [
    "calculate_sum_of_numbers",
    "sum of n natural numbers",
    "arithmetic series sum",
    "sum from 1 to n",
    "calculate_sum_of_natural_numbers",
    "calculate_sum_of_arithmetic_series",
    "calculate_sum_of_sequence"
  ],

  calculate_gross_salary: [
    "calculate_gross_salary",
    "gross salary",
    "salary calculation",
    "hra da salary",
    "basic salary calculation",
    "calculate_gross_income"
  ],

  compare_numbers: [
    "compare_numbers",
    "compare two numbers",
    "greater smaller equal",
    "compare and parity",
    "compare odd even",
    "compare_and_classify_numbers",
    "find_and_classify_larger_number",
    "compare two integers and determine their relationship and parity"
  ],

  percentage_classification: [
    "percentage_classification",
    "calculate percentage",
    "average marks",
    "classify result",
    "grade system",
    "marks classification",
    "calculate_average_and_determine_grade",
    "calculate average and grade",
    "calculate student performance"
  ],

  print_multiples_of_five: [
    "print_multiples_of_five",
    "multiples of 5",
    "print multiples of 5",
    "print_numbers_divisible_by_fives",
    "print numbers in sequence with increment",
    "print numbers from 5 to 100 with a step of 5",
    "print numbers in sequence until a certain limit",
    "print_numbers_divisible_by_five",
    "print numbers divisible by 5"
  ],

  calculate_sum: [
    "calculate_sum",
    "addition",
    "add two numbers",
    "sum of two numbers",
    "user defined function addition",
    "calculate_and_print_sum",
    "read user input and print sum"
  ],

  generate_fibonacci_series: [
    "generate_fibonacci_series",
    "fibonacci",
    "fibonacci series",
    "recursive fibonacci"
  ],

  bubble_sort: [
    "bubble_sort",
    "sort array",
    "ascending order sort",
    "bubble sort",
    "sort an array in ascending order",
    "sort an array of integers in ascending order"
  ],

  palindrome: [
    "palindrome",
    "string palindrome",
    "check palindrome string"
  ],

  sort_students_by_total_marks: [
    "sort_students_by_total_marks",
    "student marks sorting",
    "structure sorting",
    "sort students by marks",
    "sort_and_display_students_by_total_marks",
    "sort_and_print_student_scores"
  ],

  modify_variable_using_pointer: [
    "modify_variable_using_pointer",
    "pointer variable",
    "pointer access",
    "pointer operation",
    "initialize and use pointer to access variable",
    "modify_variable_value",
    "dereference_pointer",
    "check_pointer_initialization"
  ],

  // reverse_number: [
  //   "reverse_number",
  //   "reverse digits",
  //   "reverse integer"
  // ],

  // check_prime_number: [
  //   "check_prime_number",
  //   "prime number",
  //   "check prime"
  // ],

  // check_armstrong_number: [
  //   "check_armstrong_number",
  //   "armstrong number",
  //   "check armstrong"
  // ],

  // sum_of_digits: [
  //   "sum_of_digits",
  //   "digit sum",
  //   "sum of digits of number"
  // ],

  // check_palindrome: [
  //   "check_palindrome",
  //   "palindrome number",
  //   "check number palindrome"
  // ],

  // swap_two_numbers: [
  //   "swap_two_numbers",
  //   "swap numbers",
  //   "swap two integers"
  // ],

  // find_largest_element: [
  //   "find_largest_element",
  //   "largest element array",
  //   "max element array",
  //   "find maximum value in an array"
  // ],

  // find_smallest_element: [
  //   "find_smallest_element",
  //   "smallest element array",
  //   "min element array",
  //   "find_minimum"
  // ],

  // linear_search: [
  //   "linear_search",
  //   "linear search",
  //   "search element in array"
  // ],

  // count_vowels: [
  //   "count_vowels",
  //   "count vowels",
  //   "vowel count"
  // ],

  // stack_operations: [
  //   "stack_operations",
  //   "stack using array",
  //   "push pop stack"
  // ],

  // queue_array: [
  //   "queue_array",
  //   "queue using array",
  //   "enqueue dequeue"
  // ],

  // insert_node_at_position: [
  //   "insert_node_at_position",
  //   "insert linked list",
  //   "insert node"
  // ],

  // delete_node_from_linked_list: [
  //   "delete_node_from_linked_list",
  //   "delete linked list node",
  //   "remove node linked list"
  // ],

  // binary_tree_traversal: [
  //   "binary_tree_traversal",
  //   "inorder traversal",
  //   "tree traversal"
  // ],

  // read_file: [
  //   "read_file",
  //   "file read",
  //   "read from file"
  // ],

  // read_and_write_file: [
  //   "read_and_write_file",
  //   "write file",
  //   "file write"
  // ],

  // file_copy: [
  //   "file_copy",
  //   "copy file"
  // ],

  // count_newlines: [
  //   "count_newlines",
  //   "count lines",
  //   "line count file"
  // ],

  bitwise_and: [
    "bitwise_and",
    "bitwise and",
    "bitwise_and_operation"
  ],

  check_power_of_two: [
    "check_power_of_two",
    "power of 2",
    "check power of two",
    "check if a number is a power of two"
  ],

  // print_pyramid: [
  //   "print_pyramid",
  //   "star pattern",
  //   "pyramid pattern"
  // ],

  // print_pyramid_pattern: [
  //   "print_pyramid_pattern",
  //   "number pattern",
  //   "pattern numbers"
  // ]
};
export function normalizeIntent(aiIntent) {
  if (!aiIntent) return "unknown";

  const clean = aiIntent
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();

  const words = clean.split(/\s+/);

  let bestIntent = "unknown";
  let maxScore = 0;

  for (const [intent, phrases] of Object.entries(intentMap)) {
    let score = 0;

    const intentWords = intent.split("_");

    // 🔥 STRONG MATCH: exact phrase match
    for (let phrase of phrases) {
      const normalizedPhrase = phrase
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/[^a-z0-9 ]/g, "")
        .trim();

      if (clean === normalizedPhrase) {
        return intent; // ✅ exact match → immediate return
      }

      // 🔥 substring strong match
      if (clean.includes(normalizedPhrase)) {
        score += 5;
      }
    }

    // 🔥 keyword match (WEAKER)
    for (let w of words) {
      if (intentWords.includes(w)) {
        score += 1;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestIntent = intent;
    }
  }

  // 🔴 STRICT THRESHOLD
  if (maxScore >= 5) {
    return bestIntent;
  }

  return "unknown";
}