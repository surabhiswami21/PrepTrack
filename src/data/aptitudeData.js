export const aptitudeData = [
    {
        category: "Quantitative Aptitude",
        topics: [
            "Profit, Loss & Discount",
            "Percentages & Ratios",
            "Time, Speed & Distance",
            "Time & Work (Pipes & Cisterns)",
            "Permutations, Combinations & Probability",
            "Simple & Compound Interest",
            "Averages, Mixtures & Allegations",
            "Number System & HCF/LCM"
        ],
        practiceQuestions: [
            {
                id: "q1",
                question: "A train 150m long passes a pole in 15 seconds. What is its speed in km/hr?",
                options: ["32 km/hr", "36 km/hr", "40 km/hr", "45 km/hr"],
                answer: "36 km/hr",
                explanation: "Speed = 150 / 15 = 10 m/s. Convert to km/hr: 10 × (18/5) = 36 km/hr."
            },
            {
                id: "q2",
                question: "A can finish a job in 12 days and B in 18 days. Working together, in how many days will they finish?",
                options: ["6.5 days", "7.2 days", "8 days", "9.5 days"],
                answer: "7.2 days",
                explanation: "Combined rate = 1/12 + 1/18 = 5/36 job/day. Total time = 36/5 = 7.2 days."
            },
            {
                id: "q3",
                question: "If an item bought for ₹800 is sold at a 15% profit, what is the selling price?",
                options: ["₹900", "₹910", "₹920", "₹940"],
                answer: "₹920",
                explanation: "SP = 800 × 1.15 = ₹920."
            },
            {
                id: "q4",
                question: "Two dice are thrown simultaneously. What is the probability of getting a sum of 7?",
                options: ["1/12", "1/6", "5/36", "7/36"],
                answer: "1/6",
                explanation: "Favorable pairs: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6 out of 36 outcomes = 1/6."
            }
        ]
    },
    {
        category: "Logical Reasoning",
        topics: [
            "Blood Relations & Family Trees",
            "Coding-Decoding & Letter Series",
            "Direction Sense & Distance",
            "Linear & Circular Seating Arrangement",
            "Syllogisms & Venn Diagrams",
            "Number Series & Odd One Out",
            "Data Sufficiency & Puzzles",
            "Clocks & Calendars"
        ],
        practiceQuestions: [
            {
                id: "l1",
                question: "Find the next number in the series: 3, 7, 15, 31, 63, ?",
                options: ["95", "115", "127", "131"],
                answer: "127",
                explanation: "Each term follows (prev × 2) + 1: 63 × 2 + 1 = 127."
            },
            {
                id: "l2",
                question: "Pointing to a photograph, Rohan says, 'He is the only son of my grandfather's only daughter.' How is the boy related to Rohan?",
                options: ["Brother", "Cousin", "Uncle", "Self / Brother"],
                answer: "Self / Brother",
                explanation: "Grandfather's only daughter is Rohan's mother; her only son is Rohan himself (or brother if Rohan is female)."
            },
            {
                id: "l3",
                question: "If 'CODE' is coded as 'DPEF', how is 'JAVA' coded?",
                options: ["KBWB", "KBWC", "JBWB", "KCWB"],
                answer: "KBWB",
                explanation: "Each letter is shifted +1 forward: J→K, A→B, V→W, A→B."
            }
        ]
    },
    {
        category: "Verbal Ability",
        topics: [
            "Synonyms & Antonyms",
            "Sentence Correction & Grammar",
            "Reading Comprehension",
            "Para Jumbles (Sentence Rearrangement)",
            "Fill in the Blanks (Contextual Vocab)",
            "Active/Passive Voice & Direct/Indirect Speech",
            "Error Spotting & Prepositions"
        ],
        practiceQuestions: [
            {
                id: "v1",
                question: "Choose the correct sentence:",
                options: [
                    "Neither of the candidates were selected.",
                    "Neither of the candidates was selected.",
                    "Neither of the candidate was selected.",
                    "Neither candidates was selected."
                ],
                answer: "Neither of the candidates was selected.",
                explanation: "'Neither of + plural noun' always takes a singular verb ('was')."
            },
            {
                id: "v2",
                question: "Choose the synonym most nearly similar to 'PRAGMATIC':",
                options: ["Idealistic", "Practical", "Reckless", "Ambiguous"],
                answer: "Practical",
                explanation: "Pragmatic means dealing with things sensibly and realistically (practical)."
            },
            {
                id: "v3",
                question: "Identify the error: 'She has been working here (A) / since five years (B) / without a break (C).'",
                options: ["Part A", "Part B", "Part C", "No error"],
                answer: "Part B",
                explanation: "Use 'for five years' for duration; 'since' is used with a specific starting point in time."
            }
        ]
    }
];
