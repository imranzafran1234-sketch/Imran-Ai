private fun safeEvalMath(rawExpr: String): Double? {
    val expr = rawExpr
        .replace("×", "*")
        .replace("÷", "/")
        .replace("x", "*")
        .replace(Regex("\\s+"), "")

    if (expr.isEmpty() || expr.length > 80) return null
    if (!Regex("^[0-9+\\-*/().^]+$").matches(expr)) return null
    if (!Regex("[+\\-*/^]").containsMatchIn(expr)) return null

    return try {
        class MathParser(private val input: String) {
            private var pos = 0

            private fun peek(): Char =
                if (pos < input.length) input[pos] else '\u0000'

            private fun parseNumber(): Double {
                val start = pos
                var hasDot = false

                while (pos < input.length) {
                    val c = input[pos]

                    if (c.isDigit()) {
                        pos++
                    } else if (c == '.' && !hasDot) {
                        hasDot = true
                        pos++
                    } else {
                        break
                    }
                }

                if (start == pos) {
                    throw IllegalArgumentException("Number expected")
                }

                return input.substring(start, pos).toDouble()
            }

            private fun parseExpr(): Double {
                var value = parseTerm()

                while (peek() == '+' || peek() == '-') {
                    val op = input[pos++]
                    val right = parseTerm()

                    value = if (op == '+') {
                        value + right
                    } else {
                        value - right
                    }
                }

                return value
            }

            private fun parseTerm(): Double {
                var value = parsePower()

                while (peek() == '*' || peek() == '/') {
                    val op = input[pos++]
                    val right = parsePower()

                    if (op == '/') {
                        if (right == 0.0) {
                            throw ArithmeticException("Division by zero")
                        }
                        value /= right
                    } else {
                        value *= right
                    }
                }

                return value
            }

            private fun parsePower(): Double {
                val base = parseFactor()

                return if (peek() == '^') {
                    pos++
                    base.pow(parsePower())
                } else {
                    base
                }
            }

            private fun parseFactor(): Double {
                if (peek() == '+') {
                    pos++
                    return parseFactor()
                }

                if (peek() == '-') {
                    pos++
                    return -parseFactor()
                }

                if (peek() == '(') {
                    pos++
                    val value = parseExpr()

                    if (peek() != ')') {
                        throw IllegalArgumentException("Missing closing bracket")
                    }

                    pos++
                    return value
                }

                return parseNumber()
            }

            fun parse(): Double {
                val result = parseExpr()

                if (pos != input.length || !result.isFinite()) {
                    throw IllegalArgumentException("Invalid expression")
                }

                return result
            }
        }

        MathParser(expr).parse()
    } catch (_: Exception) {
        null
    }
}
