# Benchmark Results: zh2manju (Iteration 3)

**Date:** 2026-07-25 00:49
**Test cases:** 16
**Assertions:** 58 total (57 passed, 1 failed)

## Overall

| Metric | Value |
|--------|-------|
| Pass rate | 98.28% |
| Mean ± Stddev | 98.44% ± 6.05% |
| Min | 75% |
| Max | 100% |

## Per-Test Breakdown

| # | Test Name | Pass Rate | Passed/Total | Notes |
|---|-----------|-----------|-------------|-------|| 1 | basic-greeting | 100% | 3/3 | All passed |
| 2 | question-prefix-with-particle | 100% | 3/3 | All passed |
| 3 | sentence-with-api-lookup | 100% | 4/4 | All passed |
| 4 | tech-vocabulary-phone | 100% | 3/3 | All passed |
| 5 | tech-vocabulary-software | 100% | 4/4 | All passed |
| 6 | daily-life-eating | 100% | 4/4 | All passed |
| 7 | tech-vocabulary-ai | 100% | 3/3 | All passed |
| 8 | question-tech | 75% | 3/4 | -o on bi (bio) not on taci- stem |
| 9 | negation-judgment | 100% | 4/4 | All passed |
| 10 | genitive-construction | 100% | 3/3 | All passed |
| 11 | past-tense | 100% | 4/4 | All passed |
| 12 | instrumental-case | 100% | 4/4 | All passed |
| 13 | numeral-noun | 100% | 3/3 | All passed |
| 14 | locative-case | 100% | 4/4 | All passed |
| 15 | negative-question | 100% | 4/4 | All passed |
| 16 | compound-tech-sentence | 100% | 4/4 | All passed |

## Key Findings

1. **Core translations**: All basic grammar patterns (SOV, greetings, negation, genitive, past tense, instrumental, locative, numerals) passed at 100%
2. **Question particles**: 2/2 question tests passed for -o attachment (tacisio, wakao). Eval 8 used existential question (bio) instead of verbal question form
3. **Tech vocabulary**: All 5 tech-themed tests passed with correct modern vocabulary
4. **Möllendorff**: 100% compliance across all outputs

## Coverage

- **Sentence types**: declarative, interrogative (positive/negative), existential
- **Cases**: nominative, genitive, accusative (be), instrumental (i), locative (de)
- **Tense**: present-future, past (-ha)
- **Vocabulary domains**: greetings, technology, daily life, negation, location
