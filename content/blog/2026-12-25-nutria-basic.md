+++
title = "Learn Nutria in 10 minutes"
slug = "nutria-programming-language-basics"
date = "2026-12-25"
description = "A hands-on introduction to Nutria: variables, collections, control flow, functions, records, testing, and safe defaults."

[extra]
card_image = "/card-images/blog/nutria-logo-big.png"
card_image_alt = "The Nutria Programming Language Basics"
+++

<img class="article-image nutria-logo" src="/card-images/blog/nutria-logo-big.png" alt="The Nutria programming language logo" />

In [my introduction to Nutria](/blog/nutria-programming-language/), I talked about building a language in which programs are as readable as they are writable. In this blog post, I'll give you a quick tour of the language itself.

Nutria is a dynamic, Python-like language, but it borrows ideas from languages like Go & Kotlin to make programs predictable while providing modern ergonomics and preserving existing programming habits.

All the examples in this article work with Nutria [v0.54.0](https://github.com/nutria-lang/nutriac/releases/tag/v0.54.0). Let’s take a quick tour of the language.

## Installing Nutria

On macOS, install Nutria with [Homebrew](https://github.com/nutria-lang/homebrew-brew):

```bash
brew install nutria-lang/brew/nutria
nutria --version
```

You can also download a [standalone binary for macOS or Linux](https://nutrialang.org/quickstart/), or use the [in-browser playground](https://play.nutrialang.org/) without installing anything.

Let’s write our first program. Save this as `main.nutria`:

```nutria
pkg main

fun Main() {
    Println("Hello, Nutria!")
}
```

Run it:

```bash
nutria main.nutria
# Hello, Nutria!
```

Every Nutria program has a `Main` function in the `main` package. Similar to Python & Node.js, Nutria code can also be executed in an interactive shell (`nutria --repl`) without writing a complete program.

## Variables and values

We define a variable with the `let` keyword.

```nutria
pkg main

fun Main() {
    let x = 10
    let name = "Nutria"
    let height = 6.5
    let isLearning = true

    height = 7.5
    let anotherHeight = height

    Println(x, name, anotherHeight, isLearning)
}
```

Here we have an integer, a string, a floating-point number, and a Boolean. Nutria also has a distinct `null` value.

Notice that we reassign `height` using `=`, not another `let`. Writing `let height = 7.5` again in the same scope is an error. Variables are local to their block; they cannot shadow a visible local binding. There are no package-level mutable variables.

## Lists and dictionaries

Collections are fundamental to any scripting language. Let’s create a list of lovely days and a dictionary of marks.

```nutria
pkg main

import collections/dict

fun Main() {
    let lovelyDays = ["Saturday", "Sunday", "Holiday"]
    Println(lovelyDays[0])
    Println(lovelyDays[Len(lovelyDays) - 1])

    let marks = {"Physics": 95, "Common Sense": 10}
    marks["Physics"] = 98
    Println(marks["Physics"])
    Println(dict.Get(marks, "Math", 0))
}
```

Lists are zero-indexed. `Len` is a built-in function that returns the number of elements in a collection (or code points in a string). In a dictionary, keys are case-sensitive when they are strings. Reading a missing key or an invalid list index stops the program—the [`dict.Get`](https://nutrialang.org/ref/stdlib/collections/dict/) function lets you explicitly provide a fallback for a missing key.

Lists and dictionaries are mutable. If you assign one to another variable, both variables refer to the same collection; no implicit deep copy is made. Nutria also has sets, tuples and fixed-shape arrays, which you can explore in the [language reference](https://nutrialang.org/ref/spec/).

## Type conversion

A program sometimes needs to convert a value from one known type to another. The standard library’s `strconv` package handles conversions between numbers and decimal text.

```nutria
pkg main

import strconv

fun Main() {
    let age = "25"
    let years = strconv.ParseInt(age)
    Println(years == 25)

    let asText = strconv.FormatInt(years)
    Println(asText == "25")
}
```

Both comparisons in the above program print `true`. Like other well-known programming languages, Nutria does not automatically convert a string into a number. If the text is not a valid integer, `ParseInt` stops the program. For user inputs which may be invalid, use `TryParseInt`, which we will see in the Results tutorial.

See [all the strconv functions](https://nutrialang.org/ref/stdlib/strconv/).

## Conditional flow

The `if`, `elseif`, and `else` keywords let us make decisions. Suppose we want to classify someone by age.

```nutria
pkg main

fun Main() {
    let age = 13
    let whoami = ""

    if age < 0 {
        whoami = "invalid"
    } elseif age < 13 {
        whoami = "kid"
    } elseif age < 20 {
        whoami = "teen"
    } else {
        whoami = "adult"
    }

    Println(whoami)
}
```

Comparison operators include `<`, `>`, `<=`, `>=`, `==`, and `!=`. The operators are `&&` for logical AND, `||` for OR, and `!` for NOT. Unlike C, a number or string isn’t implicitly treated as `true` or `false`.

There’s another way to match values. It is called an ordinary `match`, and it can compare a value with a given set of literals, inspect its type, and use a guard.

```nutria
pkg main

fun Main() {
    let age = 13

    match age {
        case Int(n) if n < 0 { Println("invalid") }
        case Int(n) if n < 13 { Println("kid") }
        case Int(n) if n < 20 { Println("teen") }
        case Int { Println("adult") }
        else { Println("not an integer") }
    }
}
```

The cases are checked in order, and only the first matching arm executes. Ordinary matches generally require an `else` arm; exhaustive matches over a known `enum` can omit it.

## Loops

Nutria uses one keyword, `for`, for iterating through collections, ranges, and conditional loops.

```nutria
pkg main

fun Main() {
    for day := ["Saturday", "Sunday", "Holiday"] {
        Println(day)
    }

    let total = 0
    for n := 1..5 {
        atotal += n
    }
    Println(total) // 15

    let countdown = 3
    for countdown > 0 {
        Println(countdown)
        countdown -= 1
    }
}
```

The key distinction is that the range expression `1..5` includes 5 in iterated results, whereas `1..<5` excludes it. This is useful in writing algorithms that need to go from 0 (zero) to the length of a list minus one.

In the case of a list, you can also write `for index, item := items` to get the zero-based index and the value. Use `break` to stop the innermost loop or `continue` to skip to its next iteration.

## Functions and contracts

Every function starts with `fun`. A function can return a value with `return`.

```nutria
pkg main

fun square(x) {
    return x * x
}

fun Discount(price: Int, percent: Int) Int {
    return price - price * percent / 100
}

fun Main() {
    Println(square(4))
    Println(Discount(200, 15))
}
```

The first function, `square`, uses dynamic values. The second function, `Discount`, declares parameter and return contracts. Contracts are checked at runtime, and passing a string for `price` is an error in Nutria.

Nutria uses explicit `return`; the last expression in a function is not an implicit return value. Outside `Main`, a function without a return contract may return `null` by falling off the end. `Main` is a procedure, not a function that returns a process exit code.

## Records and methods

A dictionary is useful when its keys are dynamic. What if we have a known shape for our data? We can use a `record`.

```nutria
pkg main

record Product { name: String, price: Int }

fun Product::Discounted(self, percent: Int) Int {
    return self.price - self.price * percent / 100
}

fun Main() {
    let book = Product { name: "A good book", price: 200 }
    Println(book.Discounted(15)) // 170

    let sale = Product { ...book, price: 150 }
    Println(book.price, sale.price) // 200 150
}
```

A record’s fields are read-only, and their declared contracts are checked when you construct it. The spread syntax creates a new record with selected fields changed. It is a shallow update: a mutable collection inside a record may still be shared. A method is declared with `fun Type::Method(self, ...)` and called with dot notation.

## Imports, checking and testing

We have seen packages like `strconv` and `collections/dict` till now. Nutria uses a combination of camelCase & PascalCase for resources defined in a package. Package names mimic Linux file paths: `io/text`, with Public resources (Functions, records) using PascalCase and private resources using camelCase.

Nutria also includes its own formatter, checker, and test runner. Let’s add a test for a small calculation.

```nutria
pkg main

import core/test

fun square(x: Int) Int {
    return x * x
}

fun Main() {
    Println(square(5))
}

test "square of nonzero integers"(n := 1..10) {
    test.Equal(square(n), n * n)
}
```

```bash
nutria fmt main.nutria
nutria --check --tests main.nutria
nutria test main.nutria
nutria main.nutria
```

Here, the test runs for every integer from 1 through 10. `--check --tests` checks the program and test bodies without executing them; running tests executes their assertions. The ordinary script run does not execute test blocks. The formatter prints formatted source by default; use `nutria fmt --write main.nutria` to update the file.

One more thing: Nutria does not grant your script access to arbitrary files, the network, or environment variables by default. For a script reading a particular file, for instance, you must grant that access explicitly. This is especially useful when the person writing the program is an AI agent, but the person running it wants to stay in control.

## What’s next?

You now know enough Nutria to write small scripts. Next, I would learn how Nutria distinguishes expected failures, such as invalid input, from programming errors.

Continue with Handling errors with Results in Nutria, which covers Try functions, Result matches, custom failures, and testing both outcomes.

* [Quickstart](https://nutrialang.org/quickstart/)
* [Effective Nutria](https://nutrialang.org/effective-nutria/)
* [Standard library](https://nutrialang.org/ref/stdlib/)
* [Playground](https://play.nutrialang.org/)
