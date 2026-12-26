+++
title = "Introducing The Nutria Programming Language"
slug = "nutria-programming-language"
date = "2026-12-13"

[extra]
card_image = "/card-images/blog/nutria-logo-big.png"
card_image_alt = "The Nutria Programming Language"
+++

<img class="article-image nutria-logo" src="/card-images/blog/nutria-logo-big.png" alt="The Nutria programming language logo" />

I am glad to announce my new general-purpose programming language called **[Nutria](https://nutrialang.org/)**, which lets programmers & agents write code that is easy to reason about and brings together everything they've already learned. The language is heavily inspired by Go, Python & other giants, but designed from scratch to eliminate friction for newcomers while giving experienced programmers many powerful constructs.

The primary audience is Python, Ruby, and Go developers looking to write elegant programs without compromising readability.

In the age of AI, it's tempting to use highly verbose, steep-learning-curve programming languages like Rust & Zig, with the sense that AI can understand & write them. Not every use case requires that level of performance. A few areas where simplicity matters more come to mind:

1. Scripting
2. Data transformation
3. CLI tools
4. I/O heavy projects

Go strikes a good balance between performance & simplicity, but it is designed with server software in mind. It took me a while to get going in Go, whereas I can start scripting in Python in no time.

Python’s syntax, cumbersome module import system, lack of true private abstractions, and oversimplification of code can be a double-edged sword when complexity takes over. Therefore I created Nutria, a language that pairs Python-style dynamic values with Go-style packages, public/private visibility, and secure default Network/FileSystem grants. Like Go, Nutria includes a formatter to enforce a consistent style, no matter who writes Nutria code.

Nutria makes program behavior easier to reason about, which we all need in this age of vibe coding & asymmetric balance b/w writing & reviewing code. Our goal is that programs should be as readable as they are writable. Nutria was designed as a dynamic, high-level scripting language to eliminate type overhead for the reader. For example, see this code:

```nutria
pkg main

import strconv

fun Main() {
    match strconv.TryParseInt("42") {
        ok(n) { Println(n) }
        err(code, message) { Println(code, message) }
    }
}
```


The program speaks to the reader as follows: “This code belongs to the main package. The Main entry point tries to parse an integer string. Instead of failing, the program gives an option for programmers to handle errors gracefully with required information.” This feature is called Result match.



Another type of match is Order match, which lets a programmer control flow based on a value's type.


```nutria
pkg main

fun Main() {
    let value = 7
    match value {
        case 0 { Println("zero") }
        case Int(n) if n < 10 { Println("small integer") }
        case Int { Println("integer") }
        else { Println("other") }
    }
}
```


Python’s optional function parameter types are just syntactic sugar, but not Nutria’s. They are runtime parameter contracts that verify your incoming data at runtime. Even records have field contracts at runtime.



Here is a Distance calculation between two points modeled as records (rec) using Nutria.

```nutria
pkg main

import math

// Point represents a Geometric Point as a record
record Point { x: Int, y: Int }

// A record method to compute distance to a target point
Point::distanceTo(self, p) {
    return math.Sqrt(
        math.ToFloat(square(p.x - self.x)) +
        math.ToFloat(square(p.y - self.y))
    )
}

// Helper
fun square(x) {
    return x * x
}

// Entrypoint
fun Main() {
    let p1 = Point { x: 3, y: 5 }
    let p2 = Point { x: 6, y: 1 }

    Println(p1.distanceTo(p2))
}
```


Even though we promise backward compatibility like Go, Nutria is currently in developer preview; things might break, so please use it with caution in any real-world workloads.

**Note**: A robust package system, Virtual FS, Datetime and concurrency primitives are still in design.

Resources:

* Website: https://nutrialang.org/

* In-browser playground: https://play.nutrialang.org/

* Standard Library: https://nutrialang.org/ref/stdlib/

## Let's build Nutria together

A language succeeds when a community makes it their own. If you love writing simple, readable code, we'd love to have you contribute to Nutria. Help us shape what comes next.

Have a feature request or found a bug? [Open a GitHub issue](https://github.com/nutria-lang/nutriac/issues). For feedback, reach out to me at [naren.yellavula@gmail.com](mailto:naren.yellavula@gmail.com).
