---
date: 2025-08-07
title: Bitwise operators for nucleotides
permalink: /posts/bitwise-operators/
tags:
  - programming
  - biology
  - genomics
---

# Bitwise operators for nucleotides

I was trying to build my rite-of-passage de Bruijn graph, and came across the rabbit-hole of $k$-mer hashing. In that rabbit hole, I found myself wrangling with this family of operators. I knew bitwise operators were popular with aligners, $k$-mer counters and such, but I wanted to code a simple $k$-mer hash myself. I thought I'll write stuff down here so I can come back to it later when needed. It's pretty cool, and I find it to be a neat tool to use for programming in genomics. 


### DNA as bits
To start off, let's keep things simple. 4 nucleotides, no `N`, no `Y`, no `W` and so on. 
We have `ATGC`. What's a good way to effectively encode them in binary? We could start with `A=0`, `C=1`, but run out of characters for `G` and `T`. So, we add an additional digit, now we have 2 digits encoding each base. 

| Base | Encoding |
| ---- | -------- |
| `A`  | `00`     |
| `C`  | `01`     |
| `G`  | `10`     |
| `T`  | `11`     |

### Why do this?
"Converting" these bases to numbers doesn't give any mathematical meaning. A doesn't really mean `0` in any sense. Programming languages store characters as bits of numbers. Since there's many possible characters, the size of each character's "number" is pretty big. For example, a single Rust character takes up 4 bytes, which is 32 bits. 

Storing as the character 'A' takes up 32 bits. If we convert them into the encoding above, it's reduced to 2 bits. That's a sizable reduction. Rust is on the bigger end of the spectrum since it uses unicode instead of ascii like in C/C++, so the example is a little exaggerated, but makes the point. 

A side-effect of storing bases into binary bits, is that we can now use bitwise operators on them. For a quick refresher, here's 4 of them. 
Suppose we have 2 single digit binary numbers `x` and `y` (both can be either 0 or 1). 
- `&` (`AND`): 1 only if both are 1. Used to keep some bits and zero the rest. Kind of like a mask. 
- `|` (`OR`): 1 if either is 1. Used to drop bits into empty slots initialized to 0. 
- `^` (`XOR`): 1 if they differ. So, `x ^ y = 0` only if `x == y` . 
- `<<` and `>>` (left shift and right shift): slide every bit left or right. 

> This might sound dumb but I was quite confused about left shift and right shift because I wasn't sure if the number of digits change. What happens to the number of digits when we apply `<< 3` to a binary number of 9 digits? On paper, the number of digits increases (3 `0` added to the right). But on actual hardware, number of digits are usually fixed, kind of like a box of 16 digits. So whatever positions are lost, are replaced by 0s. 

### Where's the biology
> That's what my PI would say. 

Each nucleotide has 2 bits. By convention, the left bit is the 'high bit', the right one the 'low bit'. If we stuck to the convention above, `A XOR 11` gives `00 XOR 11`, which is `11` (T). (The opposite holds true too). `C ^ 11` gives `01 ^ 11` which is.. `10` (G). So, any base `XOR 11` gives the complement pairing, neat.   


Next we can also do one-bit tests, a high bit `^` low bit can tell us if it's `AT` or `GC`. 

We can only look at the low bits (`0` for purines, `1` for pyrimidines). 

So, these are just a bunch of if statements, what's the big deal? Bitwise operators are slightly faster than a character if statement. `if nucl == 'A' || nucl == 'G'` is comparable with `if nucl.low == 0`. However, the big advantage with bits is working things out in parallel. When you lay out 8 nucleotides (16 bits) and do an XOR with another 16 bit set, it's effectively processing 8 nucleotides at once. Scale that up further, and you get the idea. 


These just happened to be the operations to use because we started with a convention of A 00, C 01 and so on. But we can change things accordingly if we instead used some other convention like G 00 A 11 etc. That would mess with the reverse complement trick but we could define our own new bitwise rules that describe a reverse complement if that's the case. 


Every time a new base comes in, I shift the whole $k$-mer left by 2 bits, and drop the new base into the two empty slots with an `|`. 

```rust
for &b in seq {
    code = (code << 2) | encode_base(b)?;
}
```

That's pretty much the whole $k$-mer hash. A $k=31$ $k$-mer takes 62 bits, so it fits in a single u64. The reverse complement version still hurts my brain, but it works. It's all in [shortasm](https://github.com/artorias111/shortasm), if you want to see where I ended up using it.
