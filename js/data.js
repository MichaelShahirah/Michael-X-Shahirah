// Default Wedding Dataset (VIP + Tables 1–19)
export const DEFAULT_WEDDING_DATA = {
    event: {
        coupleNames: "Michael Calvin & Raja Shahirah",
        weddingDate: "December 05, 2026",
        venueName: "Ballroom 2 -3",
        welcomeMsg: "Welcome to our wedding celebration! Search your name to find your seat."
    },
    tables: [
        { id: "tvip", number: 0, label: "VIP", name: "VIP Family Table", zone: "Stage Front Right", capacity: 10 },
        { id: "t1", number: 1, label: "1", name: "Table 1", zone: "Stage Front Center", capacity: 10 },
        { id: "t2", number: 2, label: "2", name: "Table 2", zone: "Stage Left", capacity: 10 },
        { id: "t3", number: 3, label: "3", name: "Table 3", zone: "Near P.A System", capacity: 10 },
        { id: "t4", number: 4, label: "4", name: "Table 4", zone: "North Row", capacity: 10 },
        { id: "t5", number: 5, label: "5", name: "Table 5", zone: "Upper Runway", capacity: 10 },
        { id: "t7", number: 7, label: "7", name: "Table 7", zone: "Near Ballroom 3", capacity: 10 },
        { id: "t6", number: 6, label: "6", name: "Table 6", zone: "Lower Runway", capacity: 10 },
        { id: "t8", number: 8, label: "8", name: "Table 8", zone: "South Center", capacity: 10 },
        { id: "t9", number: 9, label: "9", name: "Table 9", zone: "Central Runway", capacity: 10 },
        { id: "t10", number: 10, label: "10", name: "Table 10", zone: "Mid North Row", capacity: 10 },
        { id: "t11", number: 11, label: "11", name: "Table 11", zone: "Upper Center", capacity: 10 },
        { id: "t12", number: 12, label: "12", name: "Table 12", zone: "Near Ballroom 2", capacity: 10 },
        { id: "t13", number: 13, label: "13", name: "Table 13", zone: "Inner Corner", capacity: 10 },
        { id: "t14", number: 14, label: "14", name: "Table 14", zone: "West Center", capacity: 10 },
        { id: "t15", number: 15, label: "15", name: "Table 15", zone: "Near Back Door", capacity: 10 },
        { id: "t16", number: 16, label: "16", name: "Table 16", zone: "West Wing Top", capacity: 10 },
        { id: "t17", number: 17, label: "17", name: "Table 17", zone: "West Wing Upper", capacity: 10 },
        { id: "t18", number: 18, label: "18", name: "Table 18", zone: "West Wing Lower", capacity: 10 },
        { id: "t19", number: 19, label: "19", name: "Table 19", zone: "West Wing Bottom", capacity: 10 }
    ],
    guests: [
        // Table VIP
        { id: "g1", name: "Michael Calvin Lanyau", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g2", name: "Raja Shahirah Binti Raja Iskandar ", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g3", name: "Mr & Mrs Juang", pax: 2, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g4", name: "Jobelly Anak Juang", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g5", name: "Raja Noor Zamira", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g6", name: "Raja Iskandar Raja Mukhtaruddin", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g7", name: "Robert Lai Anak Tukuk", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g8", name: "Rodiah", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },
        { id: "g9", name: "Sharifuddin", pax: 1, tableId: "tvip", group: "VIP", seatNote: "", dietary: "Halal" },

        // Table 1 (Groom Side)
        { id: "g10", name: "Anita Anak Lai", pax: 4, tableId: "t1", group: "Groom's Side", seatNote: "Seats 1–4", dietary: "Halal" },
        { id: "g11", name: "Barbara Robert Lai", pax: 3, tableId: "t1", group: "Groom's Side", seatNote: "Seats 5–7", dietary: "Halal" },
        { id: "g12", name: "Mr & Mrs Dr Kennedy", pax: 2, tableId: "t1", group: "Groom's Side", seatNote: "Seats 8–9", dietary: "Halal" },

        // Table 2 (Bride Side)
        { id: "g13", name: "Puteri Sophia", pax: 2, tableId: "t2", group: "Bride's Side", seatNote: "Seats 1–2", dietary: "Halal" },
        { id: "g14", name: "Raja Shahzan Azmi", pax: 2, tableId: "t2", group: "Bride's Side", seatNote: "Seats 3–4", dietary: "Halal" },
        { id: "g15", name: "Raja Asilla Binti Raja Iskandar", pax: 3, tableId: "t2", group: "Bride's Side", seatNote: "Seats 5–7", dietary: "Halal" },
        { id: "g16", name: "Raja Muzaffar Bin Raja Iskandar", pax: 1, tableId: "t2", group: "Bride's Side", seatNote: "Seat 8", dietary: "Halal" },
        { id: "g17", name: "Wan Noor Hayati", pax: 2, tableId: "t2", group: "Bride's Side", seatNote: "Seats 9–10", dietary: "Halal" },

        // Table 3 (Bride Side)
        { id: "g18", name: "Tengku Aidan", pax: 1, tableId: "t3", group: "Bride's Side", seatNote: "Seat 1", dietary: "Halal" },
        { id: "g19", name: "Sharifuddin’s family", pax: 5, tableId: "t3", group: "Bride's Side", seatNote: "Seats 2–6", dietary: "Halal" },
        { id: "g20", name: "Wan Nabilah", pax: 3, tableId: "t3", group: "Bride's Side", seatNote: "Seats 7–8", dietary: "Halal" },
        { id: "g21", name: "Arianna", pax: 1, tableId: "t3", group: "Bride's Side", seatNote: "Seat 9", dietary: "Halal" },

        // Table 4 (Groom Side)
        { id: "g22", name: "Jim Jalin", pax: 3, tableId: "t4", group: "Groom's Side", seatNote: "Seats 1–3", dietary: "Halal" },
        { id: "g23", name: "Aunty Atey @ Olivia", pax: 3, tableId: "t4", group: "Groom's Side", seatNote: "Seats 4–6", dietary: "Halal" },
        { id: "g24", name: "Elisya Jim", pax: 1, tableId: "t4", group: "Groom's Side", seatNote: "Seats 7", dietary: "Halal" },
        { id: "g25", name: "Erica Jim", pax: 1, tableId: "t4", group: "Groom's Side", seatNote: "Seats 8", dietary: "Halal" },

        // Table 5 (Groom Side)
        { id: "g26", name: "Corrina Jack", pax: 3, tableId: "t5", group: "Groom's Side", seatNote: "Seats 1–3", dietary: "Halal" },
        { id: "g27", name: "Kartini Jack", pax: 3, tableId: "t5", group: "Groom's Side", seatNote: "Seats 4–6", dietary: "Halal" },
        { id: "g28", name: "Nolly Juang", pax: 3, tableId: "t5", group: "Groom's Side", seatNote: "Seats 7–9", dietary: "Halal" },

        // Table 6 (Groom Side)
        { id: "g29", name: "Suzy Baie", pax: 10, tableId: "t6", group: "Groom's Side", seatNote: "Seats 1–10", dietary: "Halal" },

        // Table 7 (Groom Side)
        { id: "g30", name: "Macmillan Christopher", pax: 1, tableId: "t7", group: "Groom's Side", seatNote: "Seat 1", dietary: "Halal" },
        { id: "g69", name: "Joanna Michelle Christopher", pax: 1, tableId: "t7", group: "Groom's Side", seatNote: "Seat 2", dietary: "Halal" },
        { id: "g70", name: "Mark Anthony Christopher", pax: 1, tableId: "t7", group: "Groom's Side", seatNote: "Seat 3", dietary: "Halal" },
        { id: "g71", name: "Joseph Bonaventure Dillon Christopher", pax: 1, tableId: "t7", group: "Groom's Side", seatNote: "Seats 4", dietary: "Halal" },
        { id: "g31", name: "Dzulfaiz & Family ", pax: 4, tableId: "t7", group: "Groom's Side", seatNote: "Seats 5 - 8 ", dietary: "Halal" },

        // Table 8 (Groom Side)
        { id: "g32", name: "Jill Beon", pax: 4, tableId: "t8", group: "Groom's Side", seatNote: "Seats 1–4", dietary: "Halal" },
        { id: "g33", name: "Mr Beon & Family", pax: 4, tableId: "t8", group: "Groom's Side", seatNote: "Seats 5–8", dietary: "Halal" },
        { id: "g34", name: "Noeb & Angel", pax: 2, tableId: "t8", group: "Groom's Side", seatNote: "Seats 9–10", dietary: "Halal" },

        // Table 9 (Groom Side)
        { id: "g35", name: "Driver Tikes", pax: 2, tableId: "t9", group: "Groom's Side", seatNote: "Seats 1–2", dietary: "Halal" },
        { id: "g36", name: "Tikes", pax: 4, tableId: "t9", group: "Groom's Side", seatNote: "Seats 3–6", dietary: "Halal" },
        { id: "g37", name: "Mosem Sinde", pax: 4, tableId: "t9", group: "Groom's Side", seatNote: "Seats 7–10", dietary: "Halal" },

        // Table 10 (Groom Side)
        { id: "g38", name: "Edward Juang", pax: 7, tableId: "t10", group: "Groom's Side", seatNote: "Seats 1–7", dietary: "Halal" },
        { id: "g39", name: "Rohani Juang", pax: 3, tableId: "t10", group: "Groom's Side", seatNote: "Seats 8–10", dietary: "Halal" },

        // Table 11 (Groom Side)
        { id: "g40", name: "Annikie John", pax: 5, tableId: "t11", group: "Groom's Side", seatNote: "Seats 1–5", dietary: "Halal" },
        { id: "g41", name: "Suzzy", pax: 4, tableId: "t11", group: "Groom's Side", seatNote: "Seats 6–9", dietary: "Halal" },
        { id: "g42", name: "Teresa Udam", pax: 1, tableId: "t11", group: "Groom's Side", seatNote: "Seat 10", dietary: "Halal" },

        // Table 12 (Groom Side)
        { id: "g43", name: "Johnkey Juang", pax: 1, tableId: "t12", group: "Groom's Side", seatNote: "Seat 1", dietary: "Halal" },
        { id: "g44", name: "Aunty Teteng & Nok Ni", pax: 2, tableId: "t12", group: "Groom's Side", seatNote: "Seats 2–3", dietary: "Halal" },
        { id: "g45", name: "Dalox", pax: 2, tableId: "t12", group: "Groom's Side", seatNote: "Seats 4–5", dietary: "Halal" },
        { id: "g46", name: "Daring", pax: 1, tableId: "t12", group: "Groom's Side", seatNote: "Seat 6", dietary: "Halal" },
        { id: "g47", name: "Puan Tandi", pax: 1, tableId: "t12", group: "Groom's Side", seatNote: "Seat 7", dietary: "Halal" },
        { id: "g48", name: "Garlin & Fam", pax: 3, tableId: "t12", group: "Groom's Side", seatNote: "Seats 8–10", dietary: "Halal" },

        // Table 13 (Groom Side)
        { id: "g69", name: "Molly", pax: 8, tableId: "t13", group: "Groom's Side", seatNote: "Seats 1–8", dietary: "Halal" },

        // Table 14 (Groom Side)
        { id: "g49", name: "Tessalonika", pax: 3, tableId: "t14", group: "Groom's Side", seatNote: "Seats 1–3", dietary: "Halal" },
        { id: "g50", name: "Miranda FIL/MIL", pax: 2, tableId: "t14", group: "Groom's Side", seatNote: "Seats 4–5", dietary: "Halal" },
        { id: "g51", name: "Myleesa Clara ", pax: 5, tableId: "t14", group: "Groom's Side", seatNote: "Seats 6–10", dietary: "Halal" },

        // Table 15 (Groom Side)
        { id: "g52", name: "Bulex Gumeb", pax: 4, tableId: "t15", group: "Groom's Side", seatNote: "Seats 1–4", dietary: "Halal" },
        { id: "g53", name: "Leonard Gumeb", pax: 6, tableId: "t15", group: "Groom's Side", seatNote: "Seats 5–10", dietary: "Halal" },

        // Table 16
        { id: "g54", name: "Nicholes Bugik", pax: 8, tableId: "t16", group: "Guest", seatNote: "Seats 1–8", dietary: "Halal" },

        // Table 17
        { id: "g55", name: "Stewerd Abba", pax: 5, tableId: "t17", group: "Guest", seatNote: "Seats 1–5", dietary: "Halal" },
        { id: "g56", name: "Angelyn Adoi", pax: 5, tableId: "t17", group: "Guest", seatNote: "Seats 6–10", dietary: "Halal" },

        // Table 18
        { id: "g57", name: "Debbie Choo", pax: 8, tableId: "t18", group: "Guest", seatNote: "Seats 1–8", dietary: "Halal" },
        { id: "g58", name: "Edmund Choo", pax: 2, tableId: "t18", group: "Guest", seatNote: "Seats 9–10", dietary: "Halal" },

        // Table 19
        { id: "g59", name: "Salwen Ernest", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 1", dietary: "Halal" },
        { id: "g60", name: "Jeremy Jalong", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 2", dietary: "Halal" },
        { id: "g61", name: "Fazil Adha", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 3", dietary: "Halal" },
        { id: "g62", name: "Nur Qurratu ' Ain", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 4", dietary: "Halal" },
        { id: "g63", name: "Otniel Cliff", pax: 1, tableId: "t19", group: "Mark's Friend", seatNote: "Seat 5", dietary: "Halal" },
        { id: "g64", name: "Ting Chung Hwa", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 6", dietary: "Halal" },
        { id: "g65", name: "Wan Mohammad Haris", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 7", dietary: "Halal" },
        { id: "g66", name: "Mohd Nazmi Safudin", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 8", dietary: "Halal" },
        { id: "g67", name: "Mohammad Faiq", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 9", dietary: "Halal" },
        { id: "g68", name: "Awang Amerul", pax: 1, tableId: "t19", group: "Mark's Friends", seatNote: "Seat 10", dietary: "Halal" }
    ],
    tentative: [
        { id: "s1", time: "6:00 PM - 7:00 PM", title: "Guest Arrival", desc: "" },
        { id: "s2", time: "7:00 PM - 7:05 PM", title: "Entrance of The Family", desc: "Groom's family/siblings Bride's family/siblings" },
        { id: "s3", time: "7:05 PM - 7:10 PM", title: "Grand Bridal Entrance", desc: "Michael & Raja Shahirah enter via Ballroom 2 along the bridal runway to the Stage." },
        { id: "s4", time: "7:10 PM - 7:15 PM", title: "Dancer Performance", desc: "Performance from MSU College dancer team" },
        { id: "s5", time: "7:20 PM - 7:30 PM", title: "Slideshow", desc: "Bride and Groom Biography and Love Story" },
        { id: "s6", time: "7:30 PM - 7:40 PM", title: "Speeches", desc: "Heartfelt toasts from Groom's family." },
        { id: "s7", time: "7:40 PM - 7:45 PM", title: "Blessing Prayer", desc: "" },
        { id: "s8", time: "7:45 PM - 7:50 PM", title: "Dinner Service", desc: "Celebratory feast served to all tables." },
        { id: "s9", time: "8:10 PM - 8:30 PM", title: "Cake Cutting & Toasting session", desc: "Ceremonial cake cutting and family toasting on the main stage." },
        { id: "s10", time: "8:30 PM - 9:00 PM", title: "Photo Session", desc: "Table-by-table stage photography : |Groom's family/siblings > Bride's family/siblings > Other guests and friends|" },
        { id: "s11", time: "9:20 PM - 10:30 PM", title: "Open Session", desc: "Karaoke session / Open dance floor" },
        { id: "s12", time: "11:00 PM", title: "Event End", desc: "" }
    ],
    menu: [
        {
            id: "m1",
            course: "Appetizers",
            name: "Keropok Sayur",
            desc: "Crispy fried vegetable crackers",
            tags: []
        },
        {
            id: "m2",
            course: "Main Courses",
            name: "Ayam Panggang Madu",
            desc: "Honey-glazed roasted chicken with a sweet and savory caramelized finish.",
            tags: []
        },
        {
            id: "m3",
            course: "Main Courses",
            name: "Sweet & Sour Fish Fillet",
            desc: "Battered, fried fish fillets coated in a tangy, sweet tomato-based sauce.",
            tags: []
        },
        {
            id: "m4",
            course: "Main Courses",
            name: "Daging Masak Pesamah",
            desc: "A traditional Malay spiced beef dish slow-cooked in a rich coconut milk gravy with toasted coconut (kerisik) and warm spices.",
            tags: []
        },
        {
            id: "m5",
            course: "Main Courses",
            name: "Mixed Vegetables Oyster Sauce",
            desc: "Stir-fried assorted vegetables tossed in a savory oyster sauce glaze.",
            tags: []
        },
        {
            id: "m6",
            course: "Main Courses",
            name: "Deep Fried Soft Bean Curd with Thai Sauce",
            desc: "Crispy-outside, silky-inside tofu topped with a sweet, spicy, and tangy Thai chili sauce.",
            tags: []
        },
        {
            id: "m7",
            course: "Desserts",
            name: "Pengat Pisang dengan Sago Pearl",
            desc: "A traditional sweet Malay dessert made of bananas stewed in creamy coconut milk, palm sugar (gula melaka), and pandan leaves, served with chewy sago pearls.",
            tags: []
        },
        {
            id: "m8",
            course: "Beverages",
            name: "Orange Cordial",
            desc: "A classic, sweet citrus-flavored refreshment commonly served at Malaysian gatherings.",
            tags: []
        },
        {
            id: "m9",
            course: "Beverages",
            name: "Detox Drink",
            desc: "A lighter, refreshing infused beverage",
            tags: []
        }
    ]
};
