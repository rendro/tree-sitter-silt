/**
 * @file Silt grammar for tree-sitter
 * @author Robert Fleischmann
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  call: 14,
  field: 13,
  unary: 12,
  caret: 11,
  mul: 10,
  add: 9,
  range: 8,
  cmp: 7,
  eq: 6,
  and: 5,
  or: 4,
  pipe: 3,
  question: 2,
  else_: 1,
};

module.exports = grammar({
  name: 'silt',

  extras: $ => [
    /[ \t\r\n]/,
    $.line_comment,
    $.block_comment,
  ],

  word: $ => $.identifier,

  conflicts: $ => [
    [$._expression, $._pattern],
    [$.identifier_pattern, $._expression],
    [$.list_expression, $.list_pattern],
    [$.map_expression, $.map_pattern],
    [$.record_expression, $.record_pattern],
    [$.block, $.match_expression],
    [$.lambda_params, $.identifier_pattern, $._expression],
    [$.lambda_params, $._pattern_or],
    [$.pin_expression, $.pin_pattern],
    [$.field_access, $.module_access, $.record_update],
    [$._expression, $._callee_path],
  ],

  rules: {
    source_file: $ => repeat($._top_level),

    _top_level: $ => choice(
      $.import_decl,
      $.module_decl,
      $.fn_decl,
      $.type_decl,
      $.trait_decl,
      $.let_decl,
    ),

    // ── Comments ──────────────────────────────────────────────────
    line_comment: _ => token(seq('--', /[^\n]*/)),

    block_comment: $ => seq(
      '{-',
      repeat(choice(
        $.block_comment,
        /[^{-]+/,
        /\{[^-]/,
        /-[^}]/,
      )),
      '-}',
    ),

    // ── Declarations ──────────────────────────────────────────────
    import_decl: $ => seq(
      'import',
      field('path', $.module_path),
      optional(seq('as', field('alias', $.identifier))),
    ),

    module_decl: $ => seq(
      'mod',
      field('name', $.identifier),
      '{',
      repeat($._top_level),
      '}',
    ),

    fn_decl: $ => seq(
      optional('pub'),
      'fn',
      field('name', $.identifier),
      field('parameters', $.fn_parameters),
      optional(seq('->', field('return_type', $._type))),
      optional($.where_clause),
      choice(
        field('body', $.block),
        seq('=', field('body', $._expression)),
      ),
    ),

    fn_parameters: $ => seq(
      '(',
      optional(seq(
        $.fn_parameter,
        repeat(seq(',', $.fn_parameter)),
        optional(','),
      )),
      ')',
    ),

    fn_parameter: $ => seq(
      field('name', $.identifier),
      optional(seq(':', field('type', $._type))),
    ),

    where_clause: $ => seq(
      'where',
      $.where_bound,
      repeat(seq(',', $.where_bound)),
    ),

    where_bound: $ => seq(
      field('param', $.identifier),
      ':',
      field('bound', $._type),
    ),

    type_decl: $ => seq(
      optional('pub'),
      'type',
      field('name', $.type_identifier),
      optional($.type_parameters),
      choice(
        seq('{', optional($._type_body), '}'),
        seq('=', field('alias', $._type)),
      ),
    ),

    type_parameters: $ => seq(
      '(',
      $.identifier,
      repeat(seq(',', $.identifier)),
      ')',
    ),

    _type_body: $ => choice(
      $.record_body,
      $.variants_body,
    ),

    record_body: $ => seq(
      $.record_field,
      repeat(seq(',', $.record_field)),
      optional(','),
    ),

    record_field: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $._type),
    ),

    variants_body: $ => seq(
      $.variant,
      repeat(seq(',', $.variant)),
      optional(','),
    ),

    variant: $ => seq(
      field('name', $.type_identifier),
      optional($.variant_payload),
    ),

    variant_payload: $ => seq(
      '(',
      optional(seq(
        $._type,
        repeat(seq(',', $._type)),
        optional(','),
      )),
      ')',
    ),

    trait_decl: $ => seq(
      optional('pub'),
      'trait',
      field('name', $.type_identifier),
      optional(seq('for', field('target', $._type))),
      '{',
      repeat($.fn_decl),
      '}',
    ),

    let_decl: $ => seq(
      'let',
      field('pattern', $._pattern),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', $._expression),
      optional(seq('else', field('default', $._expression))),
    ),

    // ── Types ─────────────────────────────────────────────────────
    _type: $ => choice(
      $.type_identifier,
      $.identifier,
      $.generic_type,
      $.fn_type,
      $.tuple_type,
    ),

    generic_type: $ => prec(1, seq(
      field('base', $.type_identifier),
      '(',
      $._type,
      repeat(seq(',', $._type)),
      ')',
    )),

    fn_type: $ => prec(2, seq(
      choice('fn', 'Fn'),
      '(',
      optional(seq(
        $._type,
        repeat(seq(',', $._type)),
      )),
      ')',
      '->',
      $._type,
    )),

    tuple_type: $ => seq(
      '(',
      $._type,
      ',',
      optional(seq(
        $._type,
        repeat(seq(',', $._type)),
        optional(','),
      )),
      ')',
    ),

    // ── Expressions ───────────────────────────────────────────────
    _expression: $ => choice(
      $.integer,
      $.float,
      $.string,
      $.triple_string,
      $.boolean,
      $.identifier,
      $.type_identifier,
      $.module_access,
      $.field_access,
      $.call_expression,
      $.method_call,
      $.trailing_closure_call,
      $.pipe_expression,
      $.binary_expression,
      $.unary_expression,
      $.question_expression,
      $.else_expression,
      $.parenthesized_expression,
      $.unit_expression,
      $.tuple_expression,
      $.list_expression,
      $.map_expression,
      $.record_expression,
      $.record_update,
      $.match_expression,
      $.loop_expression,
      $.loop_call,
      $.when_let,
      $.when_bool,
      $.return_expression,
      $.lambda,
      $.block,
      $.pin_expression,
    ),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    unit_expression: _ => prec(1, seq('(', ')')),

    tuple_expression: $ => seq(
      '(',
      $._expression,
      ',',
      optional(seq(
        $._expression,
        repeat(seq(',', $._expression)),
        optional(','),
      )),
      ')',
    ),

    list_expression: $ => seq(
      '[',
      optional(seq(
        $._expression,
        repeat(seq(',', $._expression)),
        optional(','),
      )),
      ']',
    ),

    map_expression: $ => seq(
      '#{',
      optional(seq(
        $.map_entry,
        repeat(seq(',', $.map_entry)),
        optional(','),
      )),
      '}',
    ),

    map_entry: $ => seq(
      field('key', $._expression),
      ':',
      field('value', $._expression),
    ),

    record_expression: $ => prec(1, seq(
      field('type', $.type_identifier),
      '{',
      optional(seq(
        $.record_field_init,
        repeat(seq(',', $.record_field_init)),
        optional(','),
      )),
      '}',
    )),

    record_field_init: $ => seq(
      field('name', $.identifier),
      ':',
      field('value', $._expression),
    ),

    record_update: $ => prec.dynamic(1, prec.left(PREC.field + 1, seq(
      field('base', $._expression),
      '.',
      '{',
      $.record_field_init,
      repeat(seq(',', $.record_field_init)),
      optional(','),
      '}',
    ))),

    block: $ => seq(
      '{',
      repeat($._block_stmt),
      '}',
    ),

    _block_stmt: $ => choice(
      $.let_decl,
      $._expression,
    ),

    field_access: $ => prec.left(PREC.field, seq(
      field('object', $._expression),
      '.',
      field('field', $.identifier),
    )),

    module_access: $ => prec.left(PREC.field, seq(
      field('module', $.identifier),
      '.',
      field('name', $.identifier),
    )),

    call_expression: $ => prec.left(PREC.call, seq(
      field('function', $._expression),
      field('arguments', $.arguments),
      optional(field('trailing', $.lambda)),
    )),

    method_call: $ => prec.left(PREC.call, seq(
      field('receiver', $._expression),
      '.',
      field('method', $.identifier),
      field('arguments', $.arguments),
      optional(field('trailing', $.lambda)),
    )),

    trailing_closure_call: $ => prec.right(PREC.call, seq(
      field('function', $._callee_path),
      field('trailing', $.lambda),
    )),

    _callee_path: $ => choice(
      $.identifier,
      $.module_access,
      $.field_access,
      $.method_call,
    ),

    arguments: $ => seq(
      token.immediate('('),
      optional(seq(
        $._expression,
        repeat(seq(',', $._expression)),
        optional(','),
      )),
      ')',
    ),

    lambda: $ => seq(
      '{',
      optional($.lambda_params),
      '->',
      repeat($._block_stmt),
      '}',
    ),

    lambda_params: $ => seq(
      $._pattern,
      repeat(seq(',', $._pattern)),
    ),

    pipe_expression: $ => prec.left(PREC.pipe, seq(
      field('left', $._expression),
      '|>',
      field('right', $._expression),
    )),

    binary_expression: $ => {
      const ops = [
        ['||', PREC.or],
        ['&&', PREC.and],
        ['==', PREC.eq],
        ['!=', PREC.eq],
        ['<', PREC.cmp],
        ['>', PREC.cmp],
        ['<=', PREC.cmp],
        ['>=', PREC.cmp],
        ['..', PREC.range],
        ['+', PREC.add],
        ['-', PREC.add],
        ['*', PREC.mul],
        ['/', PREC.mul],
        ['%', PREC.mul],
        ['^', PREC.caret],
      ];
      return choice(...ops.map(([op, p]) =>
        prec.left(p, seq(
          field('left', $._expression),
          field('operator', op),
          field('right', $._expression),
        )),
      ));
    },

    unary_expression: $ => prec.right(PREC.unary, seq(
      field('operator', choice('-', '!')),
      field('operand', $._expression),
    )),

    question_expression: $ => prec.left(PREC.question, seq(
      field('operand', $._expression),
      '?',
    )),

    else_expression: $ => prec.left(PREC.else_, seq(
      field('value', $._expression),
      'else',
      field('fallback', $._expression),
    )),

    pin_expression: $ => seq('^', $.identifier),

    match_expression: $ => seq(
      'match',
      optional(field('scrutinee', $._expression)),
      '{',
      repeat($.match_arm),
      '}',
    ),

    match_arm: $ => prec(1, seq(
      field('pattern', choice($._pattern_or, $._expression)),
      optional(seq('when', field('guard', $._expression))),
      '->',
      field('body', $._expression),
      optional(','),
    )),

    _pattern_or: $ => choice(
      $._pattern,
      $.or_pattern,
    ),

    or_pattern: $ => prec.left(seq(
      $._pattern,
      repeat1(seq('|', $._pattern)),
    )),

    loop_expression: $ => seq(
      'loop',
      optional(seq(
        $.loop_binding,
        repeat(seq(',', $.loop_binding)),
      )),
      field('body', $.block),
    ),

    loop_binding: $ => seq(
      field('name', $.identifier),
      '=',
      field('value', $._expression),
    ),

    loop_call: $ => seq(
      'loop',
      field('arguments', $.arguments),
    ),

    when_let: $ => prec(1, seq(
      'when',
      'let',
      field('pattern', $._pattern),
      '=',
      field('value', $._expression),
      'else',
      field('fallback', $.block),
    )),

    when_bool: $ => prec(1, seq(
      'when',
      field('condition', $._expression),
      'else',
      field('fallback', $.block),
    )),

    return_expression: $ => prec.right(seq(
      'return',
      optional($._expression),
    )),

    // ── Patterns ──────────────────────────────────────────────────
    _pattern: $ => choice(
      $.wildcard_pattern,
      $.rest_pattern,
      $.integer,
      $.float,
      $.string,
      $.boolean,
      $.unary_pattern,
      $.pin_pattern,
      $.identifier_pattern,
      $.constructor_pattern,
      $.tuple_pattern,
      $.list_pattern,
      $.map_pattern,
      $.record_pattern,
      $.range_pattern,
    ),

    wildcard_pattern: _ => '_',

    rest_pattern: $ => seq('..', optional($.identifier)),

    identifier_pattern: $ => $.identifier,

    unary_pattern: $ => prec(PREC.unary, seq(
      '-',
      choice($.integer, $.float),
    )),

    pin_pattern: $ => seq('^', $.identifier),

    constructor_pattern: $ => prec(1, seq(
      field('name', $.type_identifier),
      optional(seq(
        '(',
        optional(seq(
          $._pattern,
          repeat(seq(',', $._pattern)),
          optional(','),
        )),
        ')',
      )),
    )),

    tuple_pattern: $ => seq(
      '(',
      $._pattern,
      ',',
      optional(seq(
        $._pattern,
        repeat(seq(',', $._pattern)),
        optional(','),
      )),
      ')',
    ),

    list_pattern: $ => seq(
      '[',
      optional(seq(
        $._pattern,
        repeat(seq(',', $._pattern)),
        optional(','),
      )),
      ']',
    ),

    map_pattern: $ => seq(
      '#{',
      optional(seq(
        $.map_pattern_entry,
        repeat(seq(',', $.map_pattern_entry)),
        optional(','),
      )),
      '}',
    ),

    map_pattern_entry: $ => seq(
      field('key', $._expression),
      ':',
      field('value', $._pattern),
    ),

    record_pattern: $ => prec(1, seq(
      field('type', $.type_identifier),
      '{',
      optional(seq(
        $.record_pattern_field,
        repeat(seq(',', $.record_pattern_field)),
        optional(','),
      )),
      '}',
    )),

    record_pattern_field: $ => choice(
      $.rest_pattern,
      seq(
        field('name', $.identifier),
        optional(seq(':', field('pattern', $._pattern))),
      ),
    ),

    range_pattern: $ => prec(PREC.range, seq(
      field('start', choice($.integer, $.float, $.unary_pattern)),
      '..',
      field('end', choice($.integer, $.float, $.unary_pattern)),
    )),

    // ── Strings ───────────────────────────────────────────────────
    string: $ => seq(
      '"',
      repeat(choice(
        $.escape_sequence,
        $.interpolation,
        alias($._string_content, $.string_content),
      )),
      '"',
    ),

    _string_content: _ => token.immediate(prec(1, /[^"\\{\n]+/)),

    interpolation: $ => seq(
      token.immediate('{'),
      $._expression,
      '}',
    ),

    escape_sequence: _ => token.immediate(seq('\\', /[nrt\\"{}]/)),

    triple_string: _ => token(seq(
      '"""',
      /([^"]|"[^"]|""[^"])*/,
      '"""',
    )),

    // ── Literals ──────────────────────────────────────────────────
    integer: _ => token(choice(
      /0[xX][0-9A-Fa-f_]+/,
      /0[bB][01_]+/,
      /\d[\d_]*/,
    )),

    float: _ => token(choice(
      /\d[\d_]*\.\d[\d_]*([eE][+-]?\d[\d_]*)?/,
      /\d[\d_]*[eE][+-]?\d[\d_]*/,
    )),

    boolean: _ => choice('true', 'false'),

    module_path: $ => seq(
      $.identifier,
      repeat(seq('.', $.identifier)),
    ),

    identifier: _ => /[a-z_][A-Za-z0-9_]*/,

    type_identifier: _ => /[A-Z][A-Za-z0-9_]*/,
  },
});
