// ==========================================
// English (en) Locale Pack
// Natural, idiomatic English tailored for Holvajeh
// ==========================================

if (typeof I18n !== 'undefined') {
    I18n.registerLanguage('en', {
        meta: {
            code: 'en',
            name: 'English',
            nativeName: 'English',
            dir: 'ltr',
            logoSrc: 'assets/logo-en.webp'
        },

        splashTiles: ['P', 'U', 'Z', 'Z', 'L', 'E'],

        strings: {
            app: {
                name: 'Holvajeh',
                loadingTitle: 'Holvajeh - Loading',
                logoAlt: 'Holvajeh Game Logo',
                loadingAria: 'Loading'
            },

            common: {
                close: 'Close',
                back: 'Back',
                coin: 'Coin',
                later: 'Later',
                on: 'On',
                off: 'Off',
                prev: 'Previous',
                next: 'Next'
            },

            main: {
                pageTitle: 'Main Menu - Holvajeh',
                startGame: 'Play',
                freePlay: 'Free Play',
                shop: 'Coin Shop',
                stats: 'Statistics',
                soundSettings: 'Sound Settings',
                settings: 'Settings',
                selectLevel: 'Select Board',
                soundLabel: 'Sound Effects',
                languageLabel: 'Language',
                updateTitle: 'New Update Available!',
                updateBtn: 'Update Now',
                checkingUpdate: 'Checking...',
                noInternetTitle: 'No Internet',
                noInternetMsg: 'Please connect to the internet to download the update.'
            },

            map: {
                pageTitle: 'Level Map',
                headerTitle: 'Level Map',
                newAchievement: 'New Unlock!',
                unlockedAlt: 'Unlocked',
                unlockDescHtml: 'A new board size is now unlocked in <span class="highlight-gold">Free Play</span>!',
                goToFreePlay: 'Play Free Play!'
            },

            stats: {
                pageTitle: 'Game Statistics',
                headerTitle: 'Statistics',
                bestTime: 'Best Time',
                avgTime: 'Average Time',
                bestMoves: 'Best Moves',
                avgMoves: 'Average Moves'
            },

            shop: {
                title: 'Coin Shop',
                pack800Title: '800 Coins',
                pack800Desc: 'Small Pouch',
                pack800Price: '35,000',
                pack2200Title: '2,200 Coins',
                pack2200Desc: 'Medium Pouch',
                pack2200Price: '79,000',
                pack4500Title: '4,500 Coins',
                pack4500Desc: 'Treasure Chest',
                pack4500Price: '159,000',
                pack10000Title: '10,000 Coins',
                pack10000Desc: 'Royal Vault',
                pack10000Price: '319,000',
                androidOnly: 'Purchases are only available in the installed Android app.',
                purchaseSuccess: 'Purchase complete! {name} added.',
                purchaseFailed: 'Purchase cancelled or no internet connection.'
            },

            rating: {
                title: 'Enjoying Holvajeh?',
                subtitle: 'Your feedback helps us make the game even better!',
                submit: 'Submit',
                later: 'Later',
                lowRatingDesc: 'Ran into an issue? Tell us so we can fix it!',
                supportBtn: 'Contact Support',
                highRatingDesc: 'Holvajeh loves you too! 😊',
                rateBtn: 'Rate Now',
                emailSubject: 'Feedback & Suggestions for Holvajeh'
            },

            ads: {
                installGame: 'Install Game'
            },

            categories: {
                animals: 'Animals',
                insects: 'Insects',
                colors: 'Colors',
                fruits: 'Fruits',
                provinces: 'Provinces',
                countries: 'Countries',
                body: 'Body Parts',
                basics: 'Basics',
                unknown: 'Unknown'
            },

            game: {
                pageTitle: 'Holvajeh',
                resetTitle: 'Restart Level',
                exitTitle: 'Exit',
                movesLabel: 'Moves:',
                movesStat: 'Moves',
                timeStat: 'Time',
                revealTitle: 'Word Hint',
                extractTitle: 'Extract Tile',
                swapTitle: 'Swap Tiles',
                freeTag: 'Free',
                victory: 'Victory!',
                trophyAlt: 'Trophy',
                nextLevel: 'Next Level',
                gameOver: 'Game Over',
                gameOverExcl: 'Game Over!',
                loseDefault: 'You ran out of moves or time.',
                retry: 'Try Again',
                mapBtn: 'Level Map',
                mapShortBtn: 'Map',
                timeUp: 'Time is up!',
                outOfMoves: 'Out of moves!',
                allLevelsCompleted: 'You have completed all levels!',
                allLevelsAlert: 'Congratulations! You finished every level!',
                ambiguousPath: 'Multiple paths available — swipe the tile instead.',
                cannotSwapEmpty: 'Cannot swap with an empty space!',
                placeExtractedFirst: 'Place the extracted tile back on the board first.',
                placeExtractedEmpty: 'Please place the extracted tile into an empty cell first.',
                allWordsFound: 'All target words have already been found!',
                invalidBoard: 'Error: Invalid letters on the board!',
                notEnoughCoins: 'Not enough coins!',
                shortWordAdj: 'short ',
                bonusWordFound: 'Bonus {adj}word "{word}" found! {percent}% discount unlocked.',
                tutorialGotIt: 'Got it',
                tutorialWelcomeDefault: 'Welcome!',
                tutorialSuccess1: 'Nice job! You formed your first word 👏',
                tutorialSuccess2: 'Awesome! The red row is complete 🟥',
                warningAlt: 'Warning',
                guideAlt: 'Guide',
                dragAlt: 'Slide'
            }
        },

        // Curated everyday international English word dictionary (general public friendly)
        wordDb: {
            animals: {
                2: ['OX'],
                3: ['CAT', 'DOG', 'COW', 'PIG', 'FOX', 'OWL', 'BAT', 'RAT', 'HEN', 'APE', 'RAM', 'YAK', 'ELK', 'EMU', 'EEL', 'CUB'],
                4: ['LION', 'BEAR', 'WOLF', 'DEER', 'FROG', 'DUCK', 'GOAT', 'FISH', 'BIRD', 'CRAB', 'SEAL', 'SWAN', 'HARE', 'MOLE', 'TOAD', 'CROW', 'DOVE', 'HAWK', 'LAMB', 'MULE', 'PONY', 'BULL', 'CALF', 'CLAM', 'LYNX', 'ORCA', 'PUMA', 'BOAR', 'TUNA'],
                5: ['TIGER', 'HORSE', 'SHEEP', 'ZEBRA', 'PANDA', 'CAMEL', 'SHARK', 'WHALE', 'EAGLE', 'SNAKE', 'MOUSE', 'GOOSE', 'HIPPO', 'KOALA', 'LLAMA', 'OTTER', 'SLOTH', 'SKUNK', 'HYENA', 'BISON', 'MOOSE', 'RAVEN', 'ROBIN', 'CRANE', 'GECKO', 'COBRA', 'CHIMP', 'SQUID', 'TROUT'],
                6: ['MONKEY', 'RABBIT', 'TURTLE', 'DONKEY', 'PARROT', 'PIGEON', 'FALCON', 'LIZARD', 'IGUANA', 'JAGUAR', 'COUGAR', 'WALRUS', 'BEAVER', 'BADGER', 'FERRET', 'WEASEL', 'BABOON', 'CANARY', 'CONDOR', 'SALMON', 'SHRIMP', 'OYSTER', 'COYOTE', 'PYTHON', 'WOMBAT']
            },
            insects: {
                3: ['ANT', 'BEE', 'FLY', 'BUG'],
                4: ['MOTH', 'WASP', 'FLEA', 'TICK', 'SLUG', 'WORM'],
                5: ['SNAIL'],
                6: ['BEETLE', 'SPIDER', 'MANTIS', 'HORNET', 'LOCUST', 'CICADA']
            },
            colors: {
                3: ['RED', 'TAN'],
                4: ['BLUE', 'PINK', 'GOLD', 'GRAY', 'CYAN', 'LIME', 'TEAL', 'NAVY', 'JADE', 'RUBY', 'ROSE', 'MINT', 'AQUA', 'RUST', 'SAND'],
                5: ['GREEN', 'WHITE', 'BLACK', 'BROWN', 'BEIGE', 'CORAL', 'IVORY', 'OLIVE', 'PEACH', 'AMBER', 'LILAC', 'CREAM', 'KHAKI', 'PEARL'],
                6: ['YELLOW', 'ORANGE', 'PURPLE', 'SILVER', 'VIOLET', 'INDIGO', 'MAROON', 'BRONZE', 'COPPER']
            },
            fruits: {
                3: ['FIG'],
                4: ['PEAR', 'PLUM', 'LIME', 'KIWI', 'DATE'],
                5: ['APPLE', 'GRAPE', 'MANGO', 'PEACH', 'LEMON', 'MELON', 'BERRY', 'GUAVA', 'OLIVE', 'PRUNE'],
                6: ['ORANGE', 'BANANA', 'CHERRY', 'PAPAYA', 'LYCHEE', 'RAISIN']
            },
            body: {
                3: ['EYE', 'EAR', 'ARM', 'LEG', 'LIP', 'TOE', 'JAW', 'RIB', 'HIP'],
                4: ['HAND', 'FOOT', 'HEAD', 'NOSE', 'NECK', 'BACK', 'CHIN', 'KNEE', 'SKIN', 'BONE', 'FACE', 'HAIR', 'NAIL', 'PALM', 'HEEL', 'CALF', 'SHIN', 'LUNG', 'VEIN', 'BROW'],
                5: ['HEART', 'BRAIN', 'MOUTH', 'TOOTH', 'CHEEK', 'CHEST', 'WAIST', 'WRIST', 'ANKLE', 'ELBOW', 'THUMB', 'SPINE', 'SKULL', 'LIVER', 'BLOOD', 'NERVE', 'SCALP', 'BEARD', 'BELLY', 'THIGH', 'JOINT', 'PUPIL'],
                6: ['FINGER', 'TONGUE', 'THROAT', 'MUSCLE', 'KIDNEY', 'TEMPLE']
            },
            countries: {
                4: ['IRAN', 'IRAQ', 'PERU', 'CUBA', 'OMAN', 'FIJI'],
                5: ['ITALY', 'SPAIN', 'JAPAN', 'CHINA', 'INDIA', 'EGYPT', 'CHILE', 'KENYA', 'GHANA', 'NEPAL', 'QATAR', 'YEMEN', 'SYRIA', 'LIBYA', 'SUDAN', 'HAITI', 'WALES'],
                6: ['FRANCE', 'BRAZIL', 'CANADA', 'MEXICO', 'GREECE', 'SWEDEN', 'NORWAY', 'POLAND', 'TURKEY', 'RUSSIA', 'JORDAN', 'KUWAIT', 'CYPRUS', 'PANAMA', 'SERBIA', 'ANGOLA', 'ZAMBIA', 'UGANDA', 'TAIWAN', 'MONACO']
            },
            basics: {
                2: ['UP', 'GO', 'IN', 'ON', 'HI', 'NO', 'DO', 'AT', 'BY', 'TO']
            }
        },

        tutorials: {
            // Level 1 (index 0): Basic sliding tutorial (CAT, DOG, OX)
            0: {
                boardState: ['C', 'A', '', 'D', 'O', 'T', 'O', 'X', 'G'],
                steps: [
                    {
                        title: 'Welcome to Holvajeh!',
                        msg: 'Slide the letter tiles into the empty space to spell the target words.',
                        target: null,
                        icon: 'assets/jam.webp',
                        requireAction: false
                    },
                    {
                        title: 'Level Mission',
                        msg: 'Your target categories appear here. In this level, spell animal names.',
                        target: '#mission-container',
                        icon: 'assets/icons/animals.webp',
                        requireAction: false
                    },
                    {
                        title: 'Your First Move',
                        msg: 'To complete "CAT", slide the "T" tile up into the empty space.',
                        target: null,
                        icon: 'assets/icons/hand-pointer.webp',
                        requireAction: true,
                        handAnim: { fromIndex: 5, toIndex: 2 },
                        dialogPos: 'bottom'
                    }
                ]
            },
            // Level 4 (index 3): Strict Coloring tutorial (ANT, BEE, GO)
            3: {
                boardState: ['A', 'T', '', 'B', 'N', 'E', 'G', 'O', 'E'],
                steps: [
                    {
                        title: 'A New Rule!',
                        msg: 'In this level, each word only counts when completed in its matching colored row.',
                        target: '#board',
                        icon: 'assets/icons/red-tile-bg.webp',
                        requireAction: false,
                        dialogPos: 'bottom'
                    },
                    {
                        title: 'Color-Matched Rows',
                        msg: 'The word "ANT" belongs in the red row.',
                        target: '#mission-container',
                        icon: 'assets/icons/insects.webp',
                        requireAction: false,
                        dialogPos: 'bottom'
                    },
                    {
                        title: 'Keep Going',
                        msg: '"A" is already in place. Now slide the "T" tile to the right.',
                        target: null,
                        icon: 'assets/icons/hand-pointer.webp',
                        requireAction: true,
                        dialogPos: 'bottom',
                        handAnim: { fromIndex: 1, toIndex: 2 }
                    },
                    {
                        title: 'Complete the Word!',
                        msg: 'Now slide the "N" tile upward to finish "ANT".',
                        target: null,
                        icon: 'assets/icons/hand-pointer.webp',
                        requireAction: true,
                        dialogPos: 'bottom',
                        handAnim: { fromIndex: 4, toIndex: 1 }
                    }
                ]
            }
        }
    });
}
