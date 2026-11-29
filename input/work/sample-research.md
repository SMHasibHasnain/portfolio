---
Title: "Sample: a research paper"
Type: research
Context: Undergraduate thesis, Daffodil International University
Year: 2026
Order: 90
Draft: true
Sample: true
Summary: >-
  A draft that shows the paper style: a journal masthead, the authors, the abstract
  and a BibTeX block to copy. Use it for a thesis, a paper under review or a
  published one. Status can change as the paper moves along.
# Status: in-progress, under-review, accepted, published or preprint
Status: in-progress
# Leave Venue out while it has none; the page then says "Working paper".
Venue: Conference or journal name
# Write your name the way settings.yml spells Author, and the page sets it in bold.
Authors:
  - S M Hasib Hasnain
  - Co-author Name
  - Supervisor Name
Abstract: >-
  One paragraph: the problem, what you did about it, what you found and why it
  matters. Write it so someone outside your field can follow the first two lines.
Highlights:
  - The question the paper answers
  - What you built or measured to answer it
  - The result, with a number
Stack: [Python, PyTorch, Hugging Face]
Facts:
  - "Question: Can a small model do X as well as a large one?"
  - "Data: Name of the dataset, its size"
  - "Method: What you trained or compared"
  - "Result: The headline number"
# Any of these can stay empty. Arxiv takes an id (2501.01234) or a link; Doi a DOI or a link.
Pdf:
Arxiv:
Doi:
Code:
Dataset:
Github: https://github.com/SMHasibHasnain
Bibtex: |
  @inproceedings{hasnain2026sample,
    title     = {Sample: a research paper},
    author    = {Hasnain, S M Hasib and Name, Co-author and Name, Supervisor},
    booktitle = {Conference or journal name},
    year      = {2026}
  }
---

## Why this question

What made you ask it, and what others had already tried.

## How I did it

The setup: data, model, how you measured.

## What I found

The numbers, a figure, and what surprised you.

## What I'd do next

The limits of this work and the question it leaves open.
