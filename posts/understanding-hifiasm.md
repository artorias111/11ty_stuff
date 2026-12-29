---
date: 2026-05-29
title: Understanding hifiasm
tags: ["genomics"]
---
# Understanding hifiasm

I run hifiasm often enough that I got uncomfortable not knowing what it does between reading my FASTQ and writing my GFA. This blog post is me working through the core of the HiFi pipeline: just the parts that take reads and produce a graph. (I've left out trio binning, Hi-C phasing and `purge_haplotigs`). I've bolded some terms that I've seen frequently used in hifiasm's docs and papers. 

## What kind of assembly graphs does Hifiasm use?

There are two ways to abstract an assembly. A [de Bruijn graph](https://en.wikipedia.org/wiki/De_Bruijn_graph) makes $k$-mers the nodes and $k-1$ overlaps the edges. A string graph makes *reads* the nodes and suffix-prefix overlaps the edges. Short-read assemblers use de Bruijn graphs because of scaling issues when you do all-vs-all comparisons ($O(N^2)$), so you chop reads into $k$-mers. HiFi reads are long and accurate, so hifiasm keeps the reads whole and builds a string graph. 

In HiFi sequencing, a molecule is sequenced $m$ times and the passes are polled via the consensus (thus the term PacBio *ccs*), so a consensus base is wrong roughly when a majority of passes land on the same wrong base:

$$\epsilon_{\text{HiFi}} \;\lesssim\; \sum_{j > m/2} \binom{m}{j} \, \epsilon_{\text{raw}}^{\,j} \, (1 - \epsilon_{\text{raw}})^{m-j}$$

With $\epsilon_{\text{raw}} \approx 0.12$ and $m = 10$, we land near $4 \times 10^{-4}$. This is optimistic. Real CCS uses a Hidden Markov Model over the subreads, and it struggles with homopolymers, because every pass tends to make the same mistake there. 

## Finding overlaps

Overlaps are found with minimizers ([this introductory tutorial](https://homolog.us/blogs/bioinfo/2017/10/25/intro-minimizer/) helped me a lot back when I was starting with them). The default is $k=51$, which is enormous by assembler standards (miniasm uses $15–19$, for context). But it's picked because HiFi reads are really accurate. 

Candidate pairs then get **base-level** alignment. Most assemblers align sketches of reads to each other, but hifiasm needs real mismatch positions later, so it cannot throw the bases away. It's essentially to characterize heterozygous regions when phasing. 

## Correcting errors without erasing the heterozygosity

The naive idea is to pile up every read overlapping your target and go with the most common base. That gets rid of sequencing errors, but it also gets rid of every heterozygous SNP, because reads from the other haplotype look just like errors. 

Hifiasm's way is to decide *which* reads are allowed to vote. Take a target read and all the reads that overlap it. A position is **informative** when there are two different bases, each backed by three or more reads. Random errors rarely put the same wrong base at the same position in three reads, but a real het site does. If an overlapping read agrees with the target at every informative position, it's **consistent** and gets to vote. If it differs at even one, it's **inconsistent** and doesn't. 

Those inconsistent reads aren't thrown away though. Hifiasm keeps track of them, because knowing that two reads come from different haplotypes is useful later, for building the primary assembly and purging duplicates.

There's a chicken-and-egg problem here: identifying het sites needs corrected reads, and correcting reads needs the het sites. So hifiasm does the whole thing three times by default (`-r 3`), and each round starts with cleaner reads. 

## Building the graph

Overlaps are recomputed on the corrected reads and a string graph is built, where only **consistent** overlaps become edges. 

What is left at a heterozygous locus is a [bubble](https://user-images.githubusercontent.com/9053403/110452767-7225e000-8100-11eb-926e-e0d67f144a8b.png). Reads on the two sides are mutually inconsistent, so no edge crosses between them. Many assemblers treat this bubble as a defect and pop it, keeping one allele and discarding the other. Hifiasm keeps it. Also, since I skipped them: Trio binning (you also have the parents' reads) and Hi-C (proximity ligation data), when you have them, are just ways of deciding which side of each bubble belongs with which, so improved *phasing*. 

## What I took away (I'm sure I'll re-read this page often)

My lab runs hifiasm pretty much every other day. If I had to remember one thing from all this, it's that the phasing happens while it's correcting errors, not after the assembly, which is neat.  

---

*Sources: [Cheng et al. (2021)](https://doi.org/10.1038/s41592-020-01056-5), "Haplotype-resolved de novo assembly using phased assembly graphs with hifiasm", Nature Methods; Myers (2005), "The fragment assembly string graph"; hifiasm parameter documentation.*
