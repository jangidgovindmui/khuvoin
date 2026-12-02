// database of all my data
const resourcesData = [
    // ==================== 12th Standard Mathematics ====================
    {
        course: "12th",
        semester: "NA",
        subject: "Mathematics",
        type: "Notes",
        title: "Class 12 Maths - All Differentiation Formulas (English Version)",
        link: "https://drive.google.com/file/d/1_ZORKsCIrFaaW-zx9GvsqY6A3DHe7sxX/view?usp=drivesdk"
    },
    
    // ==================== B.Sc - Physics - Syllabus ====================
    {
        course: "B.Sc",
        semester: "1st Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "physics-1st-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/18b06iJ7MdzjI3cpgcGdQqVjJmgyqGSjZ/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "physics-2nd-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/17024F_E9d5Adk_awdDuyIvaM6OosaAgP/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "practical-physics-2nd-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1QKbeXp5HNk2RU7NF-ymqouQHXcD2Qbdi/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "physics-3rd-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/19FLqdlrbmCl80G5fg7kO7M3B3MnNZrQr/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "practical-physics-3rd-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1XG0xzKkpIv6guEJoQmhesqGgdutrwxpe/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "4th Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "physics-4th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/11G7OyMcHwrIeG0qRYN_UaOnxCtUUpA7n/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "4th Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "practical-physics-4th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/17KkiGwIT0MywMBfRGIpF95nWjlUZ7da7/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "5th Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "physics-5th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1yIWLRxua7msNJE9yu2efy1i4zSX1tCHa/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "5th Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "practical-physics-5th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1Tnn_d6gX-85zSHiTh_bRm1Uh4rTOqyXN/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "6th Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "practical-physics-6th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1YSsycbRXAspQfx1p6MmqQuclbHhUFkLq/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "6th Sem",
        subject: "Physics",
        type: "Syllabus",
        title: "practical-physics-6th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1W961NGhy-lx4PGrudVBZSG9i2tI6TxPc/view?usp=drivesdk"
    },

    // ==================== B.Sc - CHEMISTRY - Syllabus ====================
     {
        course: "B.Sc",
        semester: "1st Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "chemistry-1st-sem syllabus, BSc UOR",
        link: "#"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "chemistry-2nd-sem syllabus, BSc UOR",
        link: "#"
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "chemistry-3rd-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1UDEIL3pGY7KPLuuTg5eyVhgnpC2qr21k/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "4th Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "chemistry-4th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1VnPdoTQqDy1EmGbp1n47Ce9U0FIUZKFx/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "5th Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "chemistry-5th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1xYz2I0bgO9aeJ9H2LHrifsTJA5Zh20zk/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "6th Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "chemistry-6th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1nri7w2dL69w6bqIAhK0oXxL_HXxnYpLV/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "1st Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "practical-chemistry-1st-sem syllabus, BSc UOR",
        link: "#"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "practical-chemistry-2nd-sem syllabus, BSc UOR",
        link: "#"
    },
        {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "practical-chemistry-3rd-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1BZvLT7AR-6FmsL0cyqfn5ZajW8C1Nj1n/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "4th Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "practical-chemistry-4th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/12qZ_AGxVcZKvJvVqG7-0Nvb35s5H-iTS/view?usp=sharing"
    },
        {
        course: "B.Sc",
        semester: "5th Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "practical-chemistry-5th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1oMNHOW35UXZ_8P_1nyVe8eaMOUOcPPD1/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "6th Sem",
        subject: "chemistry",
        type: "Syllabus",
        title: "practical-chemistry-6th-sem syllabus, BSc UOR",
        link: "https://drive.google.com/file/d/1PvTrJOyMh9XnUYzl4PVGYagq7cHf6yMX/view?usp=sharing"
    },

    // ==================== B.Sc - MATHEMATICS - Syllabus ====================
    {
        course: "B.Sc",
        semester: "1st Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-1st-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1WB749sG7uO6z9v7UL-v0GhwkjVEDdaoB/view?usp=sharing"
    }, 
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-2nd-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1jyTU2V4-ZdI-rhdZ4edLVKdfEIZUlD2I/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-3rd-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1nmVyWT15J3O9mTUEF9D9q8HLDlC70HRn/view?usp=drive_link"
    }, 
    {
        course: "B.Sc",
        semester: "4th Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-4th-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1tKnhhMJrXLpKyhUVrV6pPe6u9j-kEqxP/view?usp=sharing"
    }, 
    {
        course: "B.Sc",
        semester: "5th Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-5th-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1bLKwW-Dar4XVXwJOB2eIfo2X6N3SJjBf/view?usp=sharing"
    }, 
    {
        course: "B.Sc",
        semester: "6th Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-6th-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1SMcQmhIY6t4S5ItlX2GpFj3o5d0i4qAL/view?usp=sharing"
    }, 
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-3rd-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1CsW3WMcGvigCkL3cvYQ9r6MlY6eQ7NAD/view?usp=sharing"
    }, 
    {
        course: "B.Sc",
        semester: "4th Sem",
        subject: "mathematics",
        type: "syllabus",
        title: "maths-4th-sem syllabus, BSc UOR", 
        link: "https://drive.google.com/file/d/1Zyfx9JyRqAdvJgLO6OmRcwvFJqUEngyt/view?usp=sharing"
    }, 

    // ==================== B.Sc 2nd Sem - Chemistry ====================
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Chemistry",
        type: "Important-Topics",
        title: "Chemistry Unit-1 Important Topics (Hindi Version) 2025-26",
        link: "https://drive.google.com/file/d/1EqMUNDuQYTFXTyKp_E9quHOOzehcaxQV/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Chemistry",
        type: "Important-Topics",
        title: "Chemistry Unit-1 Important Topics (English Version) 2025-26",
        link: "https://drive.google.com/file/d/19OTo5BORHG5JlrYnWJd8JyyU1XIG0OrJ/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Chemistry",
        type: "Important-Topics",
        title: "Chemistry Unit-2 Important Topics (Hindi Version) 2025-26",
        link: "https://drive.google.com/file/d/1sI0uNYKjdsYm5WWyycuT43O-I_zs6VKX/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Chemistry",
        type: "Important-Topics",
        title: "Chemistry Unit-2 Important Topics (English Version) 2025-26",
        link: "https://drive.google.com/file/d/1U67FXq5n1Xwxg4Y6_DGPRUUBOo4XRQsY/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Chemistry",
        type: "Important-Topics",
        title: "Chemistry Unit-4 Important Topics (Hindi Version) 2025-26",
        link: "https://drive.google.com/file/d/1-uawrztn-ZTUIp23nfKMCy9FsEeVAYRc/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Chemistry",
        type: "Important-Topics",
        title: "Chemistry Unit-4 Important Topics (English Version) 2025-26",
        link: "https://drive.google.com/file/d/1i_ArqPt3KNrhEYCFdY5J9WG8ZPatlL9A/view?usp=drivesdk"
    },

    // ==================== B.Sc 2nd Sem - Mathematics ====================
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Syllabus",
        title: "Mathematics 2nd sem Syllabus (2025-26) UOR",
        link: "https://drive.google.com/file/d/14qaUi_FcK-hgfuGyJgQ1Xp-1n-F5-ejj/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Asymptote Notes",
        link: "https://drive.google.com/file/d/15ttadd7u5tpGQ-102nrGtLIEUz3o1m5f/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Envelope Notes",
        link: "https://drive.google.com/file/d/13PLQcO993etoArrCf3GXtZNNftEnttXm/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Taylor's Theorem (Taylor Pramey) Notes (Hindi)",
        link: "https://drive.google.com/file/d/1h7goBxZBOANuDiKfXe4OFwvpvs1w3Xm/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Taylor's Theorem Notes",
        link: "https://drive.google.com/file/d/1fhRnQwg6zhJYlRf9KlWzTHzpleyo4BTA/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Maclaurin Theorem Notes",
        link: "https://drive.google.com/file/d/121DjEYba725eGrGYwOO_A7JArq8fz89k/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Maxima and Minima Notes",
        link: "https://drive.google.com/file/d/1OAbbsVKNrU17xBUvOMOajSwvYiZlRH54/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "Mathematics",
        type: "Notes",
        title: "Calculus - Curve Tracing Notes",
        link: "https://drive.google.com/file/d/1oidoJA7VJtxayEL42m3sI2hmzthiB8Y3/view?usp=drivesdk"
    },

    // ==================== B.Sc 2nd Sem - Languages ====================
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "General English",
        type: "Syllabus",
        title: "General English Syllabus (2025-26)",
        link: "https://drive.google.com/file/d/1B3ifIEmDWMtXB1T1GvILUAP5I13lx2Pf/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "General Hindi",
        type: "Syllabus",
        title: "General Hindi Syllabus (2025-26)",
        link: "https://drive.google.com/file/d/1jfPjrPxiBlkVXoAtTmJPCYT1Bulps1dk/view?usp=sharing"
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "physics",
        type: "assignment",
        title: "physics-3rd-sem-assignment",
        link: "https://docs.google.com/document/d/14XTicWVcIfycXujE6GoXl4mDyHPfaVRw/edit?usp=sharing&ouid=110924621719772604685&rtpof=true&sd=true"
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "assignment",
        title: "chemistry-3rd-sem-assignment",
        link: "https://docs.google.com/document/d/14KeHMa0_v669ncC50xS851aduCOToP4D/edit?usp=sharing&ouid=110924621719772604685&rtpof=true&sd=true"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "mathematics",
        type: "Notes",
        title: "maths-2nd-sem.all NOTES, B.Sc uor 2026",
        link: "https://drive.google.com/file/d/1HgzMF3RvhDm04oj-CJC7eisXAIjwOEfs/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "mathematics",
        type: "PYQ",
        title: "MATHS 2ND-SEM. PYQS",
        link: "https://drive.google.com/file/d/1EGjeQEVlROclwBXGI5KXBbR3hUYT8hEV/view?usp=drivesdk"
    },
        // ==================== B.Sc 2nd Sem - Mathematics ====================
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "physics",
        type: "paper",
        title: "PHYSICS 2ND-SEM. previous year question paper",
        link: "https://drive.google.com/file/d/1P5fMupSQPAPoqU3qQarO8WmbVSW1zVT0/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "physics",
        type: "Notes",
        title: "PHYSICS 2nd-sem. all notes(2025-26)",
        link: "https://drive.google.com/file/d/1_OSdkaWU8yHzBiVoay2bwVwUyPNbBdxp/view?usp=drivesdk"
    },
    {
        course: "B.Sc",
        semester: "2nd Sem",
        subject: "physics",
        type: "PYQ",
        title: "PHYSICS 2nd-sem. PYQS",
        link: "https://drive.google.com/file/d/1pn7oFAHmaex_nIsySzBJ92Tw5xNvS1KH/view?usp=drivesdk"
    },

    // ==================== B.Sc 3rd Sem - physics notes ====================
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "physics",
        type: "notes",
        title: "PHYSICS 3RD-SEM. unit-3 complete notes",
        link: "https://drive.google.com/file/d/1DAFfbbZi80oLXYur8BD2Oi3I84MCvHNb/view?usp=sharing"
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "physics",
        type: "notes",
        title: "PHYSICS 3RD-SEM. unit-1 complete notes",
        link: "https://drive.google.com/file/d/1Sluc4Ru3yIB7wgIz1gYMt7jbB5VQZL_w/view?usp=sharing"
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "physics",
        type: "notes",
        title: "PHYSICS 3RD-SEM. unit-2 complete notes",
        link: "https://drive.google.com/file/d/1IbNmfIb97C34nDULSiPqA7mXliDlpEjI/view?usp=sharing"
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "physics",
        type: "notes",
        title: "PHYSICS 3RD-SEM. unit-4 complete notes",
        link: "https://drive.google.com/file/d/18Ka7OQeC4UE0RPG1xUZTgPmVHzY1XILi/view?usp=sharing"
    },

    // ==================== B.Sc 3rd Sem - chemistry notes ====================

     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "notes",
        title: "CHEMISTRY 3RD-SEM. unit-1 complete notes",
        link: "https://drive.google.com/file/d/1AIaGcL0sRu6dwed6croInmwqFo2tUZtc/view?usp=sharing"
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "notes",
        title: "CHEMISTRY 3RD-SEM. unit-2 complete notes",
        link: ""
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "notes",
        title: "CHEMISTRY 3RD-SEM. unit-3 complete notes",
        link: "https://drive.google.com/file/d/1oUwkthMdmFHplRhxse6V5oKd0GKPHKfL/view?usp=sharing"
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "chemistry",
        type: "notes",
        title: "CHEMISTRY 3RD-SEM. unit- complete notes",
        link: "https://drive.google.com/file/d/1o2S7NSZzMRWb9b0JQEuQJrBRPJWWIQOr/view?usp=sharing"
    },

                       // ==================== B.Sc 3rd Sem - mathematics notes ====================

     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "mathematics",
        type: "notes",
        title: "MATHS 3RD-SEM. unit-1 complete notes",
        link: "https://drive.google.com/file/d/1Joj3H6Pbc3XgXZZU0UBtxM21j0iR7VCg/view?usp=sharing"
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "mathematics",
        type: "notes",
        title: "MATHS 3RD-SEM. unit-2 complete notes",
        link: ""
    },
    {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "mathematics",
        type: "notes",
        title: "MATHS 3RD-SEM. unit-3 complete notes",
        link: ""
    },
     {
        course: "B.Sc",
        semester: "3rd Sem",
        subject: "mathematics",
        type: "notes",
        title: "MATHS 3RD-SEM. unit-4 complete notes",
        link: ""
    },
];
