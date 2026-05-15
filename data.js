const appData = {
    milestones: [
        {
            age: "2 months",
            categories: {
                Movement: ["Can hold head up and begins to push up when lying on the tummy"],
                Communication: ["Coos, makes gurgling sounds"],
                Cognition: ["Pays attention to faces"],
                Emotions: ["Begins to smile at people"]
            }
        },
        {
            age: "4 months",
            categories: {
                Movement: ["Holds head steady, unsupported"],
                Communication: ["Begins to babble"],
                Cognition: ["Follows moving things", "Begins to babble with eyes from side to side"],
                Emotions: ["Smiles spontaneously, especially at people"]
            }
        },
        {
            age: "6 months",
            categories: {
                Movement: ["Rolls over in both directions (front to back and back to front)"],
                Communication: ["Responds to sounds by making sounds"],
                Cognition: ["Looks around at things nearby"],
                Emotions: ["Likes to look at self in a mirror"]
            }
        },
        {
            age: "9 months",
            categories: {
                Movement: ["Sits without support"],
                Communication: ["Makes different sounds like \"mamama\" and \"babababa\""],
                Cognition: ["Move things smoothly from one hand to another"],
                Emotions: ["May be afraid of strangers"]
            }
        },
        {
            age: "1 year",
            categories: {
                Movement: ["Pulls up to stand, walks holding on to furniture"],
                Communication: ["Uses simple gestures like shaking head \"no\" or waving \"bye-bye\""],
                Cognition: ["Starts to use things correctly eg. drinks from a cup"],
                Emotions: ["Cries when mom/dad leaves"]
            }
        },
        {
            age: "1½ year",
            categories: {
                Movement: ["Walks without support"],
                Communication: ["Says several single words"],
                Cognition: ["Scribbles on his/her own"],
                Emotions: ["Points to show others something interesting"]
            }
        },
        {
            age: "2 years",
            categories: {
                Movement: ["Kicks a ball"],
                Communication: ["Points to things/pictures when they are named"],
                Cognition: ["Begins to sort shapes & colours"],
                Emotions: ["Gets excited when with other friends"]
            }
        },
        {
            age: "3 years",
            categories: {
                Movement: ["Climbs well"],
                Communication: ["Follows instructions with 2-3 steps"],
                Cognition: ["Copies a circle with pencil/crayon"],
                Emotions: ["Copies adults and friends"]
            }
        },
        {
            age: "4 years",
            categories: {
                Movement: ["Hops and stands on one foot up to 2 secs"],
                Communication: ["Can sing memorized song or poem"],
                Cognition: ["Names some colours/numbers"],
                Emotions: ["Enjoys doing new things"]
            }
        },
        {
            age: "5 years",
            categories: {
                Movement: ["Hops; may be able to skip"],
                Communication: ["Uses full sentences"],
                Cognition: ["Counts 10 or more things"],
                Emotions: ["Likes to sing/dance/act"]
            }
        }
    ],
    
    vaccinations: [
        { age: "At Birth", daysOffset: 0, vaccines: ["BCG", "bOPV", "Hepatitis B1 (Birth Dose)"] },
        { age: "6 Weeks", daysOffset: 42, vaccines: ["DTwP-1 / DTaP-1", "IPV 1", "Hepatitis B2", "Hib 1", "Rotavirus 1 (RV-5)", "PCV 1 (PCV 10/PCV 13)"] },
        { age: "10 Weeks", daysOffset: 70, vaccines: ["DTwP-2 / DTaP-2", "IPV 2", "Hepatitis B3", "Hib 2", "Rotavirus 2 (RV-5)", "PCV 2 (PCV 10/PCV 13)"] },
        { age: "14 Weeks", daysOffset: 98, vaccines: ["DTwP-3 / DTaP-3", "IPV 3", "Hepatitis B4", "Hib 3", "Rotavirus 3 (RV-5)", "PCV 3 (PCV 10/PCV 13)"] },
        { age: "6 Months", daysOffset: 182, vaccines: ["Influenza Vaccine-1 (IIV)", "BCG (if no scar)"] },
        { age: "7 Months", daysOffset: 213, vaccines: ["Influenza Vaccine-2 (IIV)"] },
        { age: "9 Months", daysOffset: 274, vaccines: ["MMR-1", "MCV-1"] },
        { age: "12 Months", daysOffset: 365, vaccines: ["Hep-A-1 (Inactivated Vaccine)", "MCV-2", "Typhoid Conjugate Vaccine"] },
        { age: "15 Months", daysOffset: 456, vaccines: ["MMR-2", "Varicella-1"] },
        { age: "18 Months", daysOffset: 548, vaccines: ["PCV B1 (PCV 10/PCV 13)", "DTwP-B-1 / DTaP-B-1", "IPV B1", "Hib B1"] },
        { age: "2 Years", daysOffset: 730, vaccines: ["Varicella-2", "Hep A2 (Inactivated Vaccine)"] },
        { age: "4-6 Years", daysOffset: 1461, vaccines: ["DTwP-B-2 / DTaP-B-2", "IPV B2", "MMR 3"] },
        { age: "Influenza yearly booster", daysOffset: null, vaccines: ["Influenza booster-1 (2nd Yr)", "Influenza booster-2 (3rd Yr)", "Influenza booster-3 (4th Yr)", "Influenza booster-4 (5th Yr)"] },
        { age: "9-12 Years", daysOffset: 3287, vaccines: ["Tdap / Td"] },
        { age: "9-14 Years", daysOffset: 3287, vaccines: ["HPV 1", "HPV 2"] },
        { age: "Optional Vaccines", daysOffset: null, vaccines: ["JE 1", "JE 2"] }
    ],

    // Simple WHO standard approximation points (3rd, 50th, 97th percentiles) for demo charts
    growthStandards: {
        boys: {
            weight: {
                labels: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60], // months
                p3: [2.5, 3.4, 4.3, 5.0, 5.6, 6.0, 6.4, 7.1, 7.7, 8.8, 9.7, 11.3, 12.7, 14.1],
                p50: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.9, 9.6, 10.9, 12.2, 14.3, 16.3, 18.3],
                p97: [4.4, 5.8, 7.1, 8.0, 8.7, 9.3, 9.8, 11.0, 12.0, 13.7, 15.3, 18.3, 21.2, 24.2]
            },
            length: {
                labels: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60],
                p3: [46.1, 50.8, 54.4, 57.3, 59.7, 61.7, 63.3, 67.7, 71.0, 76.9, 81.7, 88.7, 94.9, 100.7],
                p50: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 72.0, 75.7, 82.3, 87.8, 96.1, 103.3, 110.0],
                p97: [53.7, 58.6, 62.4, 65.5, 68.0, 70.1, 71.9, 76.2, 80.5, 87.7, 93.9, 103.5, 111.7, 119.2]
            },
            hc: {
                labels: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60],
                p3: [31.9, 34.9, 36.8, 38.1, 39.2, 40.1, 40.9, 42.6, 43.8, 45.4, 46.4, 47.7, 48.6, 49.2],
                p50: [34.5, 37.3, 39.1, 40.5, 41.6, 42.6, 43.3, 45.0, 46.1, 47.4, 48.3, 49.5, 50.4, 51.0],
                p97: [37.0, 39.6, 41.5, 42.9, 44.0, 45.0, 45.8, 47.4, 48.3, 49.5, 50.2, 51.3, 52.2, 52.8]
            }
        },
        girls: {
            weight: {
                labels: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60],
                p3: [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.5, 7.0, 8.1, 9.0, 10.8, 12.1, 13.7],
                p50: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 8.2, 8.9, 10.2, 11.5, 13.9, 16.1, 18.2],
                p97: [4.2, 5.5, 6.6, 7.5, 8.2, 8.8, 9.3, 10.5, 11.5, 13.2, 14.8, 18.1, 21.5, 24.9]
            },
            length: {
                labels: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60],
                p3: [45.4, 49.8, 53.0, 55.6, 57.8, 59.6, 61.2, 65.3, 68.9, 74.9, 80.0, 87.4, 94.1, 99.9],
                p50: [49.1, 53.7, 57.1, 59.8, 62.1, 64.0, 65.7, 70.1, 74.0, 80.7, 86.4, 95.1, 102.7, 109.4],
                p97: [52.9, 57.6, 61.1, 64.0, 66.4, 68.5, 70.3, 75.0, 79.2, 86.5, 92.9, 102.7, 111.3, 118.9]
            },
            hc: {
                labels: [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60],
                p3: [31.5, 34.3, 36.0, 37.2, 38.2, 39.0, 39.7, 41.3, 42.4, 44.0, 45.0, 46.4, 47.3, 48.0],
                p50: [33.9, 36.5, 38.3, 39.5, 40.6, 41.5, 42.2, 43.8, 44.9, 46.2, 47.2, 48.5, 49.5, 50.2],
                p97: [36.2, 38.8, 40.5, 41.9, 43.0, 43.9, 44.6, 46.3, 47.5, 48.6, 49.4, 50.6, 51.7, 52.4]
            }
        }
    }
};
