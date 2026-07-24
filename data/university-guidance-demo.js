// One completely fictional UCSI student for the connected University Demo.
(function () {
  const candidateId = "demo-ucsi-aisha-rahman";
  const modules = [
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-introduction-to-programming-1", "Completed"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-database-management-systems-4", "Completed"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-object-oriented-programming-5", "Completed"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-introduction-to-internet-technologies-8", "Completed"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-data-structures-and-algorithms-1", "Planned"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-software-project-management-8", "Planned"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-cloud-computing-11", "Planned"],
    ["ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y3-intelligent-systems-8", "Planned"],
  ].map(([moduleId,status]) => ({ moduleId, status, note:`${status} fictional Demo course record` }));

  window.CAREEROS_DEMO_STUDENTS = [{
    id:candidateId,
    name:"Aisha Rahman",
    demoScenarioId:"ucsi-single-candidate-v1",
    demoLabel:"Fictional UCSI Demo student",
    profileMeta:{ mode:"demo", isDemonstration:true },
    education:{
      universityId:"ucsi",
      university:"UCSI University",
      programmeId:"ucsi-kuala-lumpur-bachelor-of-computer-science-honours",
      programme:"Bachelor of Computer Science (Hons)",
      year:2,
      graduationYear:"2028",
    },
    careerPreferences:{
      careerFieldId:"data-ai-mathematics",
      careerTrackId:"data-analytics",
      preferredIndustries:["Technology","Financial services","Professional services"],
      preferredWorkTypes:["Hybrid","On-site"],
      guidanceNeeds:["course","career","internship"],
    },
    capabilities:{
      professionalSkills:["Python","SQL","Software testing","Requirements analysis","Data visualisation"],
      toolsAndPlatforms:["Microsoft Excel","Power BI","Java","HTML / CSS","Git / GitHub"],
      coreSkills:["Communication","Teamwork"],
      languages:["English - Fluent","Malay - Fluent","Mandarin - Basic"],
    },
    credentials:[
      { id:"ucsi-demo-credential-showcase", label:"Faculty Project Showcase - Merit Recognition", type:"award", issuer:"Fictional UCSI Demo Faculty" },
      { id:"ucsi-demo-credential-sql", label:"SQL Fundamentals Certificate", type:"credential", issuer:"Fictional Demo Learning Centre" },
      { id:"ucsi-demo-credential-power-bi", label:"Power BI Fundamentals Certificate", type:"credential", issuer:"Fictional Demo Learning Centre" },
      { id:"ucsi-demo-credential-career", label:"Career Readiness Workshop", type:"credential", issuer:"Fictional UCSI Demo Career Centre" },
      { id:"ucsi-demo-credential-leadership", label:"UCSI Student Leadership Workshop", type:"credential", issuer:"Fictional UCSI Demo Student Affairs" },
    ],
    coursePlanning:{ universityId:"ucsi", programmeId:"ucsi-kuala-lumpur-bachelor-of-computer-science-honours", year:"2", moduleSelections:modules },
    studentReflections:{
      interestText:"I want to compare data analytics, business systems, and software quality through fictional classroom evidence.",
      favouriteModules:["Database Management Systems"],
      dislikedModules:[],
      topicsToLearn:["Data quality","Software testing","Business systems"],
      careerUncertainty:"Comparing three entry-level directions",
      personalReflection:"I enjoy organising information, checking quality, and explaining findings to a team.",
    },
    experience:[
      { id:"ucsi-demo-project-campus-dashboard", type:"University group project", title:"Campus Services Usage Dashboard", organisation:"Fictional UCSI module team", role:"Student analyst", description:"Analysed anonymised campus-service usage data and built a dashboard to compare peak periods and student usage patterns.", tools:"Microsoft Excel, SQL, Power BI", skills:"Data visualisation", outcome:"Produced a dashboard and short presentation for a fictional module assessment.", proof:"Fictional Demo evidence" },
      { id:"ucsi-demo-project-library-booking", type:"Software development project", title:"Library Seat Booking Prototype", organisation:"Fictional classroom project", role:"Student developer", description:"Designed a simple prototype for students to view available study spaces and make temporary bookings.", tools:"Java, HTML / CSS, Git / GitHub", skills:"Requirements analysis, software testing", outcome:"Completed a working classroom prototype and testing report.", proof:"Fictional Demo evidence" },
      { id:"ucsi-demo-experience-club-volunteer", type:"Campus volunteer experience", title:"Student Club Data Volunteer", organisation:"Fictional UCSI student society", role:"Data volunteer", description:"Organised fictional event registrations, attendance records and feedback summaries.", tools:"Microsoft Excel", skills:"Communication, teamwork, data cleaning", outcome:"Improved the consistency of event attendance and feedback records.", proof:"Fictional Demo evidence" },
    ],
    portfolioEvidence:[],
    advisorSummary:"Support Aisha in comparing data analytics, software quality, and business systems using only her fictional shared evidence.",
    studentSharingPreferences:{
      shareWithUniversity:true,
      shareableFields:["education","coursePlanning","careerPreferences","capabilities","credentials","experience","studentReflections","universityRecommendations"],
      aiAnalysisConsent:true,
      openToCourseGuidance:true,
      openToCareerGuidance:true,
      openToInternshipRecommendations:true,
    },
  }];

  window.CAREEROS_UNIVERSITY_GUIDANCE_SEED = {
    advisorNotes:[
      { id:"ucsi-demo-note-aisha-shared", studentId:candidateId, date:"2026-07-22", advisorName:"UCSI Demo career advisor", text:"Compare the fictional dashboard and testing evidence before selecting a primary direction.", visibility:"shared-with-student", aiAnalysisConsent:true },
    ],
    recommendations:[
      { id:"ucsi-demo-rec-aisha-course", studentId:candidateId, type:"course", moduleId:"ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-data-structures-and-algorithms-1", title:"Consider Data Structures and Algorithms", reason:"Strengthens the fictional student's software and systems foundations.", priority:"High", advisorNote:"Confirm sequencing with the programme advisor.", status:"Recommended", universityId:"ucsi", sender:"UCSI Demo advisor", date:"2026-07-22" },
      { id:"ucsi-demo-rec-aisha-partner", studentId:candidateId, type:"employer", employerNetworkId:"ucsi-cimb", title:"Review CIMB company information", reason:"CIMB appears in the verified UCSI placement network; this does not claim a current vacancy.", priority:"Medium", advisorNote:"Prepare general questions before contacting the employer.", status:"Recommended", universityId:"ucsi", sender:"UCSI Demo advisor", date:"2026-07-22" },
    ],
  };
}());
