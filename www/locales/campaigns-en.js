// ==========================================
// English (en) Campaign Database (57 Levels)
// - Grid-tier category progression matches Persian:
//   * 3x3 (L1-L9): animals, insects, colors, fruits (+ basics for 2-letter slots)
//   * 4x4 (L10-L25): ONLY animals, insects, colors, fruits
//   * 5x5 (L26-L50): body & countries unlock
//   * 6x6 (L51-L56): full mix of all 6 core categories
// - 100% everyday, general-public English words
// - Shortest word (length gridSize - 1) ALWAYS last
// - Maximally spaced word distribution (minimized repeats)
// ==========================================

(function () {
    const LEVELS_CONFIG_EN = [
        {
                "id": 1,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "CAT",
                                "DOG",
                                "OX"
                        ]
                },
                "gridSize": 3
        },
        {
                "id": 2,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "COW",
                                "PIG"
                        ],
                        "basics": [
                                "UP"
                        ]
                },
                "gridSize": 3
        },
        {
                "id": 3,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "insects": [
                                "ANT"
                        ],
                        "animals": [
                                "FOX"
                        ],
                        "basics": [
                                "GO"
                        ]
                },
                "gridSize": 3
        },
        {
                "id": 4,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "insects": [
                                "ANT",
                                "BEE"
                        ],
                        "basics": [
                                "GO"
                        ]
                },
                "gridSize": 3,
                "strictColoring": true
        },
        {
                "id": 5,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "insects": [
                                "FLY"
                        ],
                        "animals": [
                                "OWL"
                        ],
                        "basics": [
                                "IN"
                        ]
                },
                "gridSize": 3,
                "strictColoring": true
        },
        {
                "id": 6,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "RED"
                        ],
                        "animals": [
                                "BAT"
                        ],
                        "basics": [
                                "ON"
                        ]
                },
                "gridSize": 3,
                "strictColoring": true
        },
        {
                "id": 7,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "TAN"
                        ],
                        "fruits": [
                                "FIG"
                        ],
                        "basics": [
                                "HI"
                        ]
                },
                "gridSize": 3
        },
        {
                "id": 8,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "RAT",
                                "HEN"
                        ],
                        "basics": [
                                "NO"
                        ]
                },
                "gridSize": 3
        },
        {
                "id": 9,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "APE",
                                "RAM",
                                "OX"
                        ]
                },
                "gridSize": 3
        },
        {
                "id": 10,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "LION",
                                "BEAR",
                                "WOLF",
                                "YAK"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 11,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "DEER",
                                "FROG",
                                "DUCK",
                                "ELK"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 12,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "GOAT",
                                "FISH",
                                "BIRD"
                        ],
                        "insects": [
                                "BUG"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 13,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "insects": [
                                "MOTH",
                                "WASP"
                        ],
                        "animals": [
                                "CRAB",
                                "EMU"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 14,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "BLUE",
                                "PINK",
                                "GOLD"
                        ],
                        "animals": [
                                "EEL"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 15,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "fruits": [
                                "PEAR",
                                "PLUM"
                        ],
                        "colors": [
                                "GRAY"
                        ],
                        "animals": [
                                "CUB"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 16,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "CYAN"
                        ],
                        "animals": [
                                "SEAL",
                                "SWAN",
                                "CAT"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 17,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "fruits": [
                                "KIWI"
                        ],
                        "animals": [
                                "HARE",
                                "MOLE",
                                "DOG"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 18,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "LIME",
                                "TEAL"
                        ],
                        "animals": [
                                "TOAD",
                                "COW"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 19,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "CROW",
                                "DOVE",
                                "HAWK",
                                "PIG"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 20,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "LAMB"
                        ],
                        "colors": [
                                "NAVY"
                        ],
                        "insects": [
                                "FLEA",
                                "BEE"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 21,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "JADE",
                                "RUBY"
                        ],
                        "animals": [
                                "MULE",
                                "FOX"
                        ]
                },
                "gridSize": 4
        },
        {
                "id": 22,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "PONY"
                        ],
                        "colors": [
                                "ROSE",
                                "MINT",
                                "RED"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 23,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "BULL",
                                "CALF"
                        ],
                        "insects": [
                                "TICK",
                                "FLY"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 24,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "CLAM"
                        ],
                        "insects": [
                                "SLUG",
                                "WORM",
                                "BUG"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 25,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "AQUA",
                                "RUST"
                        ],
                        "fruits": [
                                "DATE",
                                "FIG"
                        ]
                },
                "gridSize": 4,
                "strictColoring": true
        },
        {
                "id": 26,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "TIGER",
                                "HORSE",
                                "SHEEP",
                                "ZEBRA"
                        ],
                        "body": [
                                "HAND"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 27,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "body": [
                                "HEART",
                                "BRAIN",
                                "MOUTH",
                                "TOOTH",
                                "FOOT"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 28,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "countries": [
                                "ITALY",
                                "SPAIN",
                                "JAPAN",
                                "CHINA",
                                "IRAN"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 29,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "fruits": [
                                "APPLE",
                                "GRAPE"
                        ],
                        "colors": [
                                "GREEN",
                                "WHITE"
                        ],
                        "body": [
                                "HEAD"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 30,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "insects": [
                                "SNAIL"
                        ],
                        "body": [
                                "CHEEK",
                                "CHEST",
                                "WAIST",
                                "NOSE"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 31,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "PANDA",
                                "CAMEL"
                        ],
                        "countries": [
                                "INDIA",
                                "EGYPT",
                                "IRAQ"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 32,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "SHARK"
                        ],
                        "colors": [
                                "BLACK"
                        ],
                        "fruits": [
                                "MANGO"
                        ],
                        "body": [
                                "WRIST",
                                "NECK"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 33,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "WHALE",
                                "EAGLE",
                                "SNAKE"
                        ],
                        "body": [
                                "ANKLE",
                                "BACK"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 34,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "BROWN",
                                "BEIGE"
                        ],
                        "body": [
                                "ELBOW",
                                "THUMB",
                                "CHIN"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 35,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "fruits": [
                                "LEMON",
                                "MELON"
                        ],
                        "countries": [
                                "CHILE",
                                "KENYA",
                                "PERU"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 36,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "countries": [
                                "GHANA",
                                "NEPAL"
                        ],
                        "body": [
                                "SPINE",
                                "SKULL",
                                "KNEE"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 37,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "MOUSE",
                                "GOOSE",
                                "HIPPO"
                        ],
                        "body": [
                                "LIVER",
                                "SKIN"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 38,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "CORAL",
                                "IVORY"
                        ],
                        "body": [
                                "BLOOD",
                                "NERVE",
                                "BONE"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 39,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "fruits": [
                                "BERRY"
                        ],
                        "animals": [
                                "KOALA"
                        ],
                        "countries": [
                                "QATAR",
                                "YEMEN",
                                "CUBA"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 40,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "LLAMA"
                        ],
                        "colors": [
                                "OLIVE"
                        ],
                        "fruits": [
                                "GUAVA"
                        ],
                        "body": [
                                "SCALP",
                                "FACE"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 41,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "OTTER",
                                "SLOTH",
                                "SKUNK"
                        ],
                        "body": [
                                "BEARD",
                                "HAIR"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 42,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "HYENA",
                                "BISON",
                                "MOOSE",
                                "RAVEN"
                        ],
                        "body": [
                                "NAIL"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 43,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "countries": [
                                "SYRIA",
                                "LIBYA"
                        ],
                        "body": [
                                "BELLY",
                                "THIGH",
                                "PALM"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 44,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "ROBIN",
                                "CRANE"
                        ],
                        "colors": [
                                "PEACH",
                                "AMBER"
                        ],
                        "body": [
                                "HEEL"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 45,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "fruits": [
                                "PRUNE"
                        ],
                        "body": [
                                "JOINT",
                                "PUPIL",
                                "HEART",
                                "SHIN"
                        ]
                },
                "gridSize": 5,
                "strictColoring": true
        },
        {
                "id": 46,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "LILAC",
                                "CREAM",
                                "KHAKI"
                        ],
                        "animals": [
                                "GECKO"
                        ],
                        "body": [
                                "LUNG"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 47,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "COBRA",
                                "CHIMP"
                        ],
                        "countries": [
                                "SUDAN",
                                "HAITI",
                                "OMAN"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 48,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "PEARL"
                        ],
                        "fruits": [
                                "APPLE"
                        ],
                        "countries": [
                                "WALES"
                        ],
                        "body": [
                                "BRAIN",
                                "VEIN"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 49,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "SQUID",
                                "TROUT"
                        ],
                        "body": [
                                "MOUTH",
                                "TOOTH",
                                "BROW"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 50,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "TIGER"
                        ],
                        "colors": [
                                "GREEN"
                        ],
                        "body": [
                                "CHEEK"
                        ],
                        "countries": [
                                "ITALY",
                                "FIJI"
                        ]
                },
                "gridSize": 5
        },
        {
                "id": 51,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "MONKEY",
                                "RABBIT",
                                "TURTLE",
                                "DONKEY",
                                "PARROT",
                                "HORSE"
                        ]
                },
                "gridSize": 6,
                "strictColoring": true
        },
        {
                "id": 52,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "insects": [
                                "BEETLE",
                                "SPIDER"
                        ],
                        "fruits": [
                                "BANANA",
                                "CHERRY",
                                "PAPAYA",
                                "GRAPE"
                        ]
                },
                "gridSize": 6
        },
        {
                "id": 53,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "colors": [
                                "YELLOW",
                                "ORANGE"
                        ],
                        "countries": [
                                "FRANCE",
                                "BRAZIL",
                                "CANADA",
                                "SPAIN"
                        ]
                },
                "gridSize": 6,
                "strictColoring": true
        },
        {
                "id": 54,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "PIGEON"
                        ],
                        "fruits": [
                                "LYCHEE"
                        ],
                        "insects": [
                                "MANTIS"
                        ],
                        "colors": [
                                "PURPLE"
                        ],
                        "body": [
                                "FINGER",
                                "CHEST"
                        ]
                },
                "gridSize": 6
        },
        {
                "id": 55,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "FALCON",
                                "LIZARD",
                                "IGUANA",
                                "JAGUAR"
                        ],
                        "body": [
                                "TONGUE",
                                "WAIST"
                        ]
                },
                "gridSize": 6,
                "strictColoring": true
        },
        {
                "id": 56,
                "title": "",
                "scenario": "specific_words",
                "targets": {
                        "animals": [
                                "COUGAR",
                                "WALRUS",
                                "BEAVER"
                        ],
                        "countries": [
                                "MEXICO",
                                "GREECE"
                        ],
                        "colors": [
                                "WHITE"
                        ]
                },
                "gridSize": 6
        },
        {
                "id": 57,
                "title": "Nature Puzzle",
                "scenario": "picture_puzzle",
                "imageTarget": "assets/logo-2.webp",
                "gridSize": 4
        }
];

    if (typeof I18n !== 'undefined') {
        I18n.registerCampaigns('en', LEVELS_CONFIG_EN);
    }
})();
