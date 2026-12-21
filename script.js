/**
 * ATSScan AI — Smart Resume Analyzer
 * Pure Vanilla JavaScript Client-Side Engine
 * 100% Private, Local ATS Scoring & Document Extraction
 */

// ==========================================================================
// 1. STATE & STORAGE
// ==========================================================================

const STATE = {
    mode: 'upload', // 'upload' | 'text'
    uploadedFile: null,
    resumeText: '',
    jobText: '',
    targetRole: '',
    lastAnalysis: null,
    lastResumeText: '',
    lastJobText: '',
    activeKeywordFilter: 'all', // 'all' | 'matched' | 'missing'
    activeXrayFilter: 'all', // 'all' | 'keywords' | 'impact'
    selectedSimulatorBullet: '',
    activeInterviewFilter: 'all', // 'all' | 'gap' | 'claim' | 'role'
    practicedQuestions: {},
    tailoredViewMode: 'highlighted' // 'highlighted' | 'clean'
};

const COMPANY_SAMPLE_KEYS = [
    'tcs', 'infosys', 'wipro', 'accenture', 'cognizant', 'hcltech',
    'google', 'microsoft', 'amazon', 'flipkart', 'zoho'
];

const STORAGE_KEYS = {
    THEME: 'atsscan_theme',
    HISTORY: 'atsscan_history_v1'
};

// ==========================================================================
// 2. COMPREHENSIVE SKILL & KEYWORD TAXONOMY
// ==========================================================================

const TAXONOMY = {
    technicalSkills: [
        'python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'c', 'golang', 'go', 'rust',
        'ruby', 'php', 'swift', 'kotlin', 'scala', 'r', 'dart', 'matlab', 'bash', 'shell', 'powershell',
        'sql', 'nosql', 'pl/sql', 't-sql', 'html', 'html5', 'css', 'css3', 'sass', 'scss', 'tailwind css', 'json', 'xml',
        'react', 'react.js', 'react native', 'angular', 'vue', 'vue.js', 'next.js', 'nuxt.js', 'svelte', 'flutter',
        'nodejs', 'node.js', 'express', 'express.js', 'django', 'flask', 'fastapi', 'spring',
        'spring boot', 'hibernate', 'microservices', '.net', 'asp.net', '.net core', 'ruby on rails', 'laravel',
        'graphql', 'rest api', 'restful api', 'grpc', 'redux', 'pytorch', 'tensorflow', 'scikit-learn', 'pandas', 'numpy'
    ],
    toolsAndCloud: [
        'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes',
        'terraform', 'ansible', 'jenkins', 'gitlab', 'github', 'github actions', 'ci/cd', 'helm', 'prometheus', 'grafana',
        'git', 'jira', 'confluence', 'linux', 'unix', 'windows server', 'active directory', 'nginx', 'apache',
        'postgresql', 'postgres', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb',
        'oracle', 'sqlite', 'kafka', 'rabbitmq', 'firebase', 'supabase', 'snowflake', 'databricks', 'spark',
        'power bi', 'tableau', 'excel', 'etl', 'selenium', 'cypress', 'playwright', 'junit', 'testng', 'jest',
        'appium', 'jmeter', 'siem', 'splunk', 'wireshark', 'burp suite', 'nmap', 'owasp', 'figma',
        'postman', 'swagger', 'webpack', 'vite', 'npm', 'yarn', 'pnpm', 'maven', 'gradle'
    ],
    domainAndMethods: [
        'agile', 'scrum', 'kanban', 'devops', 'devsecops', 'sre', 'machine learning', 'deep learning', 'artificial intelligence', 'ai',
        'natural language processing', 'nlp', 'computer vision', 'data science', 'data analytics', 'data engineering',
        'data modeling', 'data structures', 'algorithms', 'system design', 'distributed systems', 'microservices',
        'object-oriented programming', 'oop', 'test-driven development', 'tdd', 'unit testing', 'integration testing',
        'end-to-end testing', 'automation testing', 'manual testing', 'api testing', 'performance testing',
        'cross-functional', 'leadership', 'communication', 'problem solving', 'teamwork', 'collaboration',
        'product management', 'roadmap', 'user research', 'a/b testing', 'stakeholder management',
        'project management', 'performance optimization', 'scalability', 'security', 'cybersecurity',
        'penetration testing', 'vulnerability assessment', 'incident response', 'cloud security', 'ui/ux', 'wireframing', 'prototyping'
    ]
};

// Common English Stop Words
const STOP_WORDS = new Set([
    'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t',
    'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
    'can', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing',
    'don\'t', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t',
    'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers',
    'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in',
    'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t',
    'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our',
    'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s',
    'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs',
    'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re',
    'they\'ve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t',
    'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s',
    'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t',
    'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself',
    'yourselves', 'will', 'shall', 'may', 'might', 'must', 'need', 'needs', 'also', 'etc', 'including',
    'experience', 'years', 'work', 'job', 'role', 'team', 'candidate', 'ability', 'proficient', 'knowledge'
]);

// Action Verbs for Impact Assessment
const ACTION_VERBS = [
    'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed', 'collaborated',
    'conducted', 'created', 'delivered', 'deployed', 'designed', 'developed', 'directed', 'eliminated',
    'engineered', 'enhanced', 'established', 'executed', 'expanded', 'formulated', 'generated', 'guided',
    'implemented', 'improved', 'increased', 'initiated', 'integrated', 'introduced', 'launched', 'led',
    'managed', 'maximized', 'mentored', 'minimized', 'modernized', 'negotiated', 'optimized', 'orchestrated',
    'overhauled', 'pioneered', 'planned', 'reduced', 'refactored', 'resolved', 'restructured', 'revamped',
    'scaled', 'simplified', 'spearheaded', 'standardized', 'streamlined', 'strengthened', 'supervised',
    'transformed', 'upgraded'
];

const METRIC_REGEX_PATTERN = '(?:\\$\\d+(?:[.,]\\d+)*[kKmMbB+]?|\\b\\d+(?:[.,]\\d+)*(?:%|\\+|(?:[kKmMxX])\\b|\\s+(?:percent|users|million|thousand|projects|clients)\\b))';

// ==========================================================================
// 3. SAMPLE DATA (FOR DEMO & EVALUATION)
// ==========================================================================

const SAMPLE_JOBS = {
    // --- IT SECTOR ROLES ---
    fullstack: {
        title: 'Senior Full Stack Software Engineer',
        text: `We are looking for a Senior Full Stack Software Engineer proficient in JavaScript, TypeScript, React, and Node.js to build scalable web applications.
Requirements:
- 3+ years experience with React, Next.js, Redux, and modern CSS/Sass.
- Strong backend experience with Node.js, Express, RESTful APIs, and GraphQL.
- Hands-on database proficiency with PostgreSQL, Redis, and MongoDB.
- Experience with Docker, Kubernetes, AWS (ECS, S3, Lambda), and CI/CD pipelines.
- Proficient in Git, Jest unit testing, and Agile/Scrum team collaboration.
- Excellent communication, system design skills, and passion for performance optimization.`
    },
    frontend: {
        title: 'Frontend Developer (React & TypeScript)',
        text: `We are hiring a Frontend Developer to craft fast, accessible, and responsive web applications using React and TypeScript.
Key Responsibilities & Requirements:
- Strong mastery of HTML5, CSS3, Sass, Tailwind CSS, JavaScript (ES6+), and TypeScript.
- 2+ years building production SPAs with React, Next.js, Redux, and Vite/Webpack.
- Experience integrating REST APIs and GraphQL endpoints with proper state management and caching.
- Focus on web performance optimization, cross-browser compatibility, and UI/UX best practices.
- Proficiency with Git, Jest, React Testing Library, Cypress, and Agile workflows.`
    },
    backend: {
        title: 'Backend Software Engineer (Node.js / Java)',
        text: `Seeking a Backend Software Engineer to design, build, and scale high-throughput APIs and microservices.
Requirements:
- 2+ years of backend development experience in Node.js (Express/NestJS) or Java (Spring Boot).
- Strong expertise in RESTful APIs, GraphQL, gRPC, and microservices architecture.
- Solid database skills with PostgreSQL, MySQL, MongoDB, and Redis caching.
- Experience with message queues (Kafka or RabbitMQ), Docker, Kubernetes, and AWS/GCP.
- Deep understanding of data structures, algorithms, system design, security, and unit/integration testing.`
    },
    javafullstack: {
        title: 'Java Full Stack Developer',
        text: `Looking for a Java Full Stack Developer to build enterprise-grade web applications and microservices.
Requirements:
- Strong proficiency in Core Java, Spring Boot, Hibernate, and RESTful API development.
- Frontend expertise in Angular or React, TypeScript, HTML5, CSS3, and Bootstrap/Tailwind CSS.
- Hands-on experience with Oracle, PostgreSQL, or MySQL databases and SQL query optimization.
- Familiarity with Maven/Gradle, Git, Jenkins CI/CD, Docker, and cloud deployments (AWS or Azure).
- Knowledge of JUnit, Mockito, Agile/Scrum, and object-oriented programming (OOP) principles.`
    },
    pythondev: {
        title: 'Python Backend Developer (Django / FastAPI)',
        text: `We are seeking a Python Developer to architect scalable backend services, APIs, and data pipelines.
Requirements:
- 2+ years of experience with Python, Django, Flask, or FastAPI.
- Strong skills in building RESTful APIs, authentication (JWT/OAuth2), and asynchronous task processing.
- Experience with PostgreSQL, Redis, MongoDB, and ORM optimization.
- Hands-on knowledge of Docker, Linux, AWS (EC2, S3, Lambda), Git, and CI/CD pipelines.
- Experience writing automated tests with PyTest, unit testing, and following clean code practices.`
    },
    devops: {
        title: 'DevOps & Cloud Engineer (AWS / Kubernetes)',
        text: `We are looking for a DevOps & Cloud Engineer to automate deployments, scale cloud infrastructure, and improve reliability.
Key Requirements:
- Strong experience with AWS, Azure, or Google Cloud (GCP) and Linux administration.
- Expertise in Docker, Kubernetes, Helm, and container orchestration.
- Hands-on Infrastructure as Code (IaC) using Terraform and configuration management with Ansible.
- Experience building CI/CD pipelines with Jenkins, GitHub Actions, or GitLab CI.
- Monitoring and observability skills using Prometheus, Grafana, ELK stack, and security best practices (DevSecOps).`
    },
    datascience: {
        title: 'Data Scientist / Machine Learning Engineer',
        text: `Seeking a Data Scientist with deep expertise in Python, Machine Learning, Deep Learning, and SQL.
Key Responsibilities:
- Build, train, and evaluate predictive statistical models using PyTorch, TensorFlow, and Scikit-learn.
- Perform exploratory data analysis and data modeling using Pandas, NumPy, and SQL.
- Deploy machine learning models into production using Docker, FastAPI, and AWS.
- Create impactful data visualizations and dashboards in Tableau or Power BI.
- Strong mathematical background, problem solving, and cross-functional communication skills.`
    },
    dataanalyst: {
        title: 'Data Analyst / Business Intelligence (BI)',
        text: `Hiring a Data Analyst to transform raw datasets into actionable business insights and interactive dashboards.
Requirements:
- Strong proficiency in SQL (joins, CTEs, window functions), Excel, and Python (Pandas, NumPy).
- Hands-on experience designing executive dashboards and reports in Power BI or Tableau.
- Experience with ETL pipelines, data modeling, Snowflake or Databricks, and A/B testing.
- Strong analytical, problem solving, and stakeholder communication skills.`
    },
    qaengineer: {
        title: 'QA & Automation Test Engineer (SDET)',
        text: `We are looking for a QA Automation Engineer to ensure software quality across web, mobile, and API layers.
Requirements:
- Proficiency in Java, Python, or JavaScript/TypeScript for test automation.
- Hands-on experience with Selenium WebDriver, Cypress, or Playwright and TestNG/JUnit.
- Experience with API testing using Postman, REST Assured, and performance testing with JMeter.
- Familiarity with CI/CD integration (Jenkins, GitHub Actions), Jira, Git, and Agile/Scrum QA processes.
- Strong knowledge of manual testing, regression testing, test-driven development (TDD), and defect tracking.`
    },
    cybersecurity: {
        title: 'Cybersecurity Analyst / InfoSec Engineer',
        text: `Seeking a Cybersecurity Analyst to protect enterprise infrastructure, monitor threats, and conduct vulnerability assessments.
Requirements:
- Hands-on experience with SIEM tools (Splunk), incident response, and log analysis.
- Knowledge of OWASP Top 10, penetration testing, Burp Suite, Wireshark, and Nmap.
- Familiarity with network security, firewalls, IAM, cloud security (AWS/Azure), and Linux/Windows Server hardening.
- Strong analytical, security auditing, and cross-functional communication skills.`
    },
    mobiledev: {
        title: 'Mobile App Developer (React Native / Flutter)',
        text: `We are hiring a Mobile App Developer to build high-performance cross-platform iOS and Android applications.
Requirements:
- 2+ years of experience with React Native (TypeScript/JavaScript) or Flutter (Dart).
- Knowledge of native mobile concepts (Android Kotlin/Java or iOS Swift), state management, and offline storage.
- Experience integrating RESTful APIs, GraphQL, Firebase, and push notifications.
- Familiarity with Git, CI/CD mobile pipelines, App Store / Play Store deployment, and performance optimization.`
    },
    uiux: {
        title: 'UI/UX Designer & Frontend Specialist',
        text: `Looking for a UI/UX Designer who can design intuitive digital products and collaborate closely with engineering teams.
Requirements:
- Strong portfolio showcasing wireframing, prototyping, design systems, and user research in Figma.
- Understanding of responsive design, accessibility (WCAG), and usability / A/B testing.
- Working knowledge of HTML5, CSS3, Tailwind CSS, and React component handoff.
- Excellent collaboration, stakeholder management, and visual problem-solving skills.`
    },
    sysadmin: {
        title: 'System Administrator / IT Infrastructure Engineer',
        text: `Hiring a System Administrator to manage enterprise servers, cloud identity, networks, and IT operations.
Requirements:
- Strong hands-on administration of Linux (Ubuntu/RHEL) and Windows Server environments.
- Experience with Active Directory, DNS, DHCP, VPN, and virtualization/cloud (AWS or Azure).
- Scripting proficiency in Bash or PowerShell for routine automation and backups.
- Knowledge of IT security patching, monitoring, troubleshooting, and Jira/ITSM ticketing.`
    },
    productmanager: {
        title: 'Product Manager — SaaS Applications',
        text: `We are hiring a Product Manager to lead cross-functional product development for our cloud platform.
Qualifications:
- 3+ years experience managing product lifecycle from discovery to launch.
- Strong expertise in Agile product management, roadmap planning, user research, and Jira.
- Data-driven mindset with proficiency in SQL, Google Analytics, and A/B testing.
- Proven track record collaborating with UX designers, engineers, and executive stakeholders.
- Superior communication, leadership, and analytical problem-solving skills.`
    },

    // --- TOP IT & TECH COMPANIES ---
    tcs: {
        title: 'TCS — Assistant System Engineer / Java Developer',
        text: `Tata Consultancy Services (TCS) is hiring an Assistant System Engineer / Software Developer for enterprise digital transformation projects.
Key Responsibilities & Skills:
- Develop, test, and maintain enterprise applications using Java, Spring Boot, or Python.
- Build responsive UI modules using HTML5, CSS3, JavaScript, React, or Angular.
- Write optimized SQL queries and work with Oracle, MySQL, or PostgreSQL databases.
- Collaborate in Agile/Scrum sprints using Git, Jira, and CI/CD pipelines (Jenkins/Docker).
- Strong foundation in Object-Oriented Programming (OOP), Data Structures, Algorithms, and RESTful APIs.
- Excellent analytical, problem-solving, and client communication skills.`
    },
    infosys: {
        title: 'Infosys — Systems Engineer (Full Stack & Cloud)',
        text: `Infosys is seeking Systems Engineers to build and modernize cloud-native applications for global enterprise clients.
Requirements:
- Proficiency in Java, Python, or JavaScript/TypeScript with hands-on full stack experience (React/Angular + Node.js/Spring Boot).
- Solid understanding of SQL/NoSQL databases (PostgreSQL, MySQL, MongoDB) and REST API integration.
- Exposure to AWS or Microsoft Azure cloud services, Docker, Git, and unit testing.
- Strong fundamentals in Data Structures, Algorithms, DBMS, and System Design.
- Ability to work in cross-functional Agile teams with high ownership and problem-solving skills.`
    },
    wipro: {
        title: 'Wipro — Project Engineer (Cloud & DevOps)',
        text: `Wipro is hiring a Project Engineer to support cloud migration, automation, and enterprise application delivery.
Requirements:
- Hands-on skills in Linux/Unix administration, Bash/Python scripting, and Git.
- Experience with AWS or Azure cloud infrastructure, Docker, Kubernetes, and Terraform.
- Knowledge of CI/CD pipelines using Jenkins, GitLab, or GitHub Actions.
- Familiarity with Java/.NET/Node.js applications, SQL databases, and monitoring tools (Prometheus/Grafana).
- Strong troubleshooting, Agile collaboration, and communication skills.`
    },
    accenture: {
        title: 'Accenture — Application Development Analyst',
        text: `Accenture is looking for an Application Development Analyst to design, build, and configure modern enterprise applications.
Requirements:
- Strong coding proficiency in Java, C#/.NET, Python, or JavaScript (React/Node.js).
- Experience developing RESTful APIs, microservices, and integrating cloud services (AWS/Azure/GCP).
- Hands-on experience with SQL, Git, Agile/Scrum methodologies, and automated testing (JUnit/Selenium).
- Strong problem-solving, stakeholder management, and cross-functional teamwork skills.`
    },
    cognizant: {
        title: 'Cognizant — Programmer Analyst (Java / Spring Boot)',
        text: `Cognizant is hiring a Programmer Analyst to deliver scalable backend and web solutions for BFSI and healthcare clients.
Key Skills & Qualifications:
- Strong knowledge of Core Java, Spring Boot, Microservices, and REST APIs.
- Frontend familiarity with Angular or React, HTML5, CSS3, and JavaScript.
- Database proficiency in MySQL, Oracle, or PostgreSQL and strong SQL query skills.
- Experience with Maven, Git, Jenkins, Docker, Jira, and Agile testing practices (JUnit/Postman).
- Good communication, analytical thinking, and debugging skills.`
    },
    hcltech: {
        title: 'HCLTech — Software Engineer (.NET / React / Azure)',
        text: `HCLTech is seeking a Software Engineer to build scalable web platforms and cloud-integrated enterprise systems.
Requirements:
- Proficiency in C#, .NET Core, ASP.NET, and RESTful API architecture.
- Frontend experience with React, TypeScript, JavaScript, HTML5, and CSS3.
- Strong database experience in SQL Server (T-SQL), PostgreSQL, or MongoDB.
- Working knowledge of Microsoft Azure, Docker, CI/CD (Azure DevOps / GitHub Actions), and Git.
- Strong OOP concepts, unit testing, and Agile delivery experience.`
    },
    google: {
        title: 'Google — Software Engineer (Backend & Distributed Systems)',
        text: `Google is hiring Software Engineers to design, develop, test, and maintain massive-scale distributed systems and cloud services.
Minimum Qualifications:
- Strong proficiency in one or more general-purpose languages: C++, Java, Python, or Go.
- Deep expertise in Data Structures, Algorithms, System Design, and Distributed Systems.
- Experience with large-scale web applications, Unix/Linux environments, microservices, and gRPC/REST APIs.
- Familiarity with Google Cloud (GCP), Kubernetes, Docker, CI/CD, and automated testing.
- Strong analytical problem-solving, scalability focus, and cross-functional collaboration.`
    },
    microsoft: {
        title: 'Microsoft — Software Engineer (Azure Cloud & AI)',
        text: `Microsoft is looking for a Software Engineer to build reliable, high-performance cloud and AI-powered developer products.
Qualifications:
- 2+ years of software engineering experience in C#, .NET, Java, Python, or TypeScript/React.
- Experience designing scalable microservices, distributed systems, and REST/GraphQL APIs.
- Hands-on experience with Microsoft Azure (or AWS/GCP), Kubernetes, Docker, and CI/CD pipelines.
- Strong foundation in algorithms, data modeling, security, and test-driven development (TDD).
- Passion for customer obsession, collaboration, and engineering excellence.`
    },
    amazon: {
        title: 'Amazon — Software Development Engineer I (SDE-1)',
        text: `Amazon is hiring an SDE-1 to build resilient, low-latency, high-scale services powering e-commerce and AWS platforms.
Basic Qualifications:
- Strong proficiency in Java, Python, C++, or TypeScript/Node.js.
- Solid CS fundamentals in Data Structures, Algorithms, Object-Oriented Design, and System Design.
- Experience building RESTful APIs, distributed systems, and working with SQL/NoSQL (DynamoDB, PostgreSQL, Redis).
- Familiarity with AWS services (EC2, S3, Lambda, ECS), Docker, Linux, and CI/CD automation.
- Strong ownership, unit/integration testing, and performance optimization mindset.`
    },
    flipkart: {
        title: 'Flipkart — Software Development Engineer (Frontend / Full Stack)',
        text: `Flipkart is hiring an SDE to craft ultra-fast, scalable web experiences for millions of daily e-commerce shoppers.
Requirements:
- Expertise in JavaScript (ES6+), TypeScript, React, Redux, Next.js, HTML5, and CSS3.
- Experience optimizing Core Web Vitals, bundle sizes, caching, and cross-browser performance.
- Familiarity with Node.js, REST APIs, GraphQL, Webpack/Vite, and Jest/Cypress testing.
- Strong foundation in data structures, algorithms, system design, and Agile collaboration.`
    },
    zoho: {
        title: 'Zoho — Software Developer (Java / Web Applications)',
        text: `Zoho is seeking passionate Software Developers to build SaaS productivity and enterprise web applications from scratch.
Requirements:
- Strong programming fundamentals in Java, C/C++, or Python and Data Structures & Algorithms.
- Web development skills in JavaScript, HTML5, CSS3, React/Vue, and RESTful APIs.
- Solid understanding of relational databases (MySQL, PostgreSQL), SQL, and Linux environments.
- Clean coding practices, debugging skills, security awareness, and strong problem-solving aptitude.`
    }
};

const SAMPLE_RESUME = `Akash Raj Pandit
Senior Full Stack Engineer
akash.rajpandit.dev@gmail.com | +1 (555) 382-9102 | linkedin.com/in/akash-dev | github.com/akash-dev

SUMMARY
Results-driven Full Stack Engineer with 4+ years of experience architecting high-performance web applications using JavaScript, TypeScript, React, and Node.js. Proven track record in microservices, RESTful APIs, Docker, and AWS cloud deployments.

PROFESSIONAL EXPERIENCE
Senior Full Stack Developer | Apex Cloud Technologies (2022 - Present)
- Architected and deployed scalable React and TypeScript frontend, boosting user engagement by 35%.
- Built RESTful APIs and GraphQL microservices using Node.js and Express, supporting 200,000+ daily active users.
- Optimized PostgreSQL database queries and implemented Redis caching, reducing server response latency by 45%.
- Streamlined CI/CD deployment pipelines using Docker, GitHub Actions, and AWS (S3, ECS), reducing release time by 50%.
- Spearheaded Agile sprint planning and mentored 4 junior developers in unit testing with Jest.

Full Stack Software Engineer | Horizon Interactive (2020 - 2022)
- Developed responsive web interfaces using React, Redux, and CSS3, achieving 99.8% cross-browser compatibility.
- Integrated PostgreSQL and MongoDB databases for e-commerce transactional workloads.
- Collaborated with product managers and designers in Jira to deliver 12 major feature milestones on schedule.

EDUCATION
Bachelor of Technology in Computer Science & Engineering
State Technical University, GPA: 3.8/4.0 (2016 - 2020)

TECHNICAL SKILLS
- Languages: JavaScript (ES6+), TypeScript, Python, SQL, HTML5, CSS3
- Frameworks & Libraries: React, Node.js, Express, Next.js, Redux
- Databases & Storage: PostgreSQL, MongoDB, Redis
- Cloud & DevOps: AWS, Docker, Git, GitHub Actions, CI/CD, Linux
- Methodologies: Agile, Scrum, REST APIs, GraphQL, System Design, Unit Testing`;

// ==========================================================================
// 4. THEME MANAGEMENT
// ==========================================================================

function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
    showToast(`Switched to ${newTheme} mode`, 'info');
}

// ==========================================================================
// 5. TOAST NOTIFICATIONS
// ==========================================================================

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// ==========================================================================
// 6. RESUME PARSING (PDF, DOCX, TXT)
// ==========================================================================

if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

async function extractTextFromPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();

        let lastY;
        let pageText = '';
        for (const item of textContent.items) {
            if (lastY !== undefined && Math.abs(item.transform[5] - lastY) > 5) {
                pageText += '\n';
            } else if (pageText && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
                pageText += ' ';
            }
            pageText += item.str;
            lastY = item.transform[5];
        }

        if (pageText.trim()) {
            fullText += pageText.trim() + '\n\n';
        }
    }

    return fullText.trim();
}

async function extractTextFromDocx(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return (result.value || '').trim();
}

function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

async function processFile(file) {
    if (!file) return;

    // File validation
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSizeBytes) {
        showToast('File size exceeds 10MB limit. Please upload a smaller file.', 'error');
        return;
    }

    const fileName = file.name;
    const lowerName = fileName.toLowerCase();
    const isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf';
    const isDocx = lowerName.endsWith('.docx') || file.type.includes('wordprocessingml');
    const isTxt = lowerName.endsWith('.txt') || file.type.includes('text/plain');

    if (!isPdf && !isDocx && !isTxt) {
        showToast('Unsupported file type. Please upload a PDF, DOCX, or TXT resume.', 'error');
        return;
    }

    const dropZone = document.getElementById('dropZone');
    const fileCard = document.getElementById('fileCard');
    const uploadLoader = document.getElementById('uploadLoader');
    const loaderText = document.getElementById('uploadLoaderText');
    const fileTextPreview = document.getElementById('fileTextPreview');

    // UI state
    if (dropZone) dropZone.style.display = 'none';
    if (fileCard) fileCard.style.display = 'none';
    if (fileTextPreview) fileTextPreview.style.display = 'none';
    if (uploadLoader) {
        uploadLoader.style.display = 'flex';
        loaderText.textContent = `Extracting text from ${fileName}...`;
    }

    try {
        let extractedText = '';

        if (isPdf) {
            if (!window.pdfjsLib) throw new Error('PDF parsing library is unavailable.');
            extractedText = await extractTextFromPDF(file);
            if (!extractedText || extractedText.length < 20) {
                showToast('Warning: Low text content detected. Scanned image PDFs cannot be parsed by ATS scanners.', 'warning');
            }
        } else if (isDocx) {
            if (!window.mammoth) throw new Error('Word document parser is unavailable.');
            extractedText = await extractTextFromDocx(file);
        } else {
            extractedText = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = () => reject(new Error('Failed to read text file.'));
                reader.readAsText(file);
            });
        }

        STATE.uploadedFile = file;
        STATE.resumeText = extractedText;

        // Keep textarea in sync
        const textarea = document.getElementById('resume');
        if (textarea) {
            textarea.value = extractedText;
            updateResumeCharCount();
        }

        // Populate File Card
        const nameEl = document.getElementById('fileNameDisplay');
        const sizeEl = document.getElementById('fileSizeDisplay');
        const previewEl = document.getElementById('previewContent');

        if (nameEl) nameEl.textContent = fileName;
        if (sizeEl) sizeEl.textContent = formatFileSize(file.size);
        if (previewEl) previewEl.textContent = extractedText || '(No text extracted)';

        if (uploadLoader) uploadLoader.style.display = 'none';
        if (fileCard) fileCard.style.display = 'flex';
        showToast(`Extracted resume text from "${fileName}"`, 'success');
    } catch (err) {
        console.error('File parsing error:', err);
        if (uploadLoader) uploadLoader.style.display = 'none';
        if (dropZone) dropZone.style.display = 'flex';
        showToast(`Could not extract resume: ${err.message || 'Error parsing document'}`, 'error');
    }
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
    event.target.value = '';
}

function removeUploadedFile() {
    STATE.uploadedFile = null;
    STATE.resumeText = '';

    const textarea = document.getElementById('resume');
    if (textarea) {
        textarea.value = '';
        updateResumeCharCount();
    }

    const fileCard = document.getElementById('fileCard');
    const fileTextPreview = document.getElementById('fileTextPreview');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    if (fileCard) fileCard.style.display = 'none';
    if (fileTextPreview) fileTextPreview.style.display = 'none';
    if (dropZone) dropZone.style.display = 'flex';
    if (fileInput) fileInput.value = '';

    showToast('Uploaded resume removed', 'info');
}

function toggleExtractedTextPreview() {
    const preview = document.getElementById('fileTextPreview');
    const toggleBtn = document.getElementById('togglePreviewBtn');
    if (!preview) return;

    if (preview.style.display === 'none' || !preview.style.display) {
        preview.style.display = 'block';
        if (toggleBtn) toggleBtn.querySelector('span').textContent = 'Hide Text';
    } else {
        preview.style.display = 'none';
        if (toggleBtn) toggleBtn.querySelector('span').textContent = 'View Text';
    }
}

// ==========================================================================
// 7. TAB & INPUT MANAGEMENT
// ==========================================================================

function switchResumeTab(mode) {
    STATE.mode = mode;
    const tabUpload = document.getElementById('tabUpload');
    const tabText = document.getElementById('tabText');
    const fileUploadPane = document.getElementById('fileUploadPane');
    const textInputPane = document.getElementById('textInputPane');

    if (mode === 'upload') {
        tabUpload.classList.add('active');
        tabUpload.setAttribute('aria-selected', 'true');
        tabText.classList.remove('active');
        tabText.setAttribute('aria-selected', 'false');
        fileUploadPane.style.display = 'flex';
        textInputPane.style.display = 'none';
    } else {
        tabText.classList.add('active');
        tabText.setAttribute('aria-selected', 'true');
        tabUpload.classList.remove('active');
        tabUpload.setAttribute('aria-selected', 'false');
        fileUploadPane.style.display = 'none';
        textInputPane.style.display = 'flex';

        // Pre-fill text area if empty and uploaded file text exists
        const textarea = document.getElementById('resume');
        if (textarea && !textarea.value.trim() && STATE.resumeText) {
            textarea.value = STATE.resumeText;
            updateResumeCharCount();
        }
    }
}

function updateResumeCharCount() {
    const text = document.getElementById('resume').value || '';
    STATE.resumeText = text;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const counter = document.getElementById('resumeCharCount');
    if (counter) counter.textContent = `${text.length} characters • ${words} words`;
}

function updateJobDescCharCount() {
    const text = document.getElementById('jobDesc').value || '';
    STATE.jobText = text;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const counter = document.getElementById('jobCharCount');
    if (counter) counter.textContent = `${text.length} characters • ${words} words`;
}

function clearResumeText() {
    const textarea = document.getElementById('resume');
    if (textarea) textarea.value = '';
    STATE.resumeText = '';
    updateResumeCharCount();
}

function clearJobText() {
    const textarea = document.getElementById('jobDesc');
    if (textarea) textarea.value = '';
    STATE.jobText = '';
    updateJobDescCharCount();
}

function clearAll(showFeedback = false) {
    removeUploadedFile();
    clearResumeText();
    clearJobText();
    document.getElementById('targetRoleName').value = '';
    document.getElementById('sampleJobSelect').value = '';
    document.getElementById('resultsSection').style.display = 'none';
    const companySection = document.getElementById('companyMatchSection');
    if (companySection) companySection.style.display = 'none';
    STATE.lastAnalysis = null;
    STATE.lastResumeText = '';
    STATE.lastJobText = '';
    if (showFeedback) showToast('Workspace cleared', 'info');
}

function loadSelectedSampleJob(key) {
    if (!key || !SAMPLE_JOBS[key]) return;
    const job = SAMPLE_JOBS[key];
    document.getElementById('targetRoleName').value = job.title;
    document.getElementById('jobDesc').value = job.text;
    updateJobDescCharCount();
    showToast(`Loaded sample role: ${job.title}`, 'success');
}

function loadSampleAnalysis() {
    // Populate sample resume and sample full stack job
    switchResumeTab('text');
    document.getElementById('resume').value = SAMPLE_RESUME;
    updateResumeCharCount();

    const sampleJob = SAMPLE_JOBS.fullstack;
    document.getElementById('targetRoleName').value = sampleJob.title;
    document.getElementById('jobDesc').value = sampleJob.text;
    updateJobDescCharCount();

    // Scroll to workspace & run analysis automatically
    const workspace = document.getElementById('workspace');
    if (workspace) workspace.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
        analyzeResume();
    }, 400);
}

// ==========================================================================
// 8. ALGORITHMIC ANALYSIS ENGINE
// ==========================================================================

function extractTokens(text) {
    const lower = text.toLowerCase();
    // Clean punctuation, preserve technical characters like +, #, ., /
    const cleaned = lower.replace(/[^\w\s+#.-]/g, ' ');
    return cleaned.split(/\s+/).filter(w => w.length > 1 && !STOP_WORDS.has(w));
}

function extractKeywordsWithTaxonomy(resumeText, jobText) {
    const resumeLower = resumeText.toLowerCase();
    const jobLower = jobText.toLowerCase();

    const jobTokens = extractTokens(jobText);
    const resumeTokens = extractTokens(resumeText);

    // Build frequency map for raw job tokens
    const jobTokenFreq = new Map();
    jobTokens.forEach(token => {
        if (!STOP_WORDS.has(token) && token.length > 2) {
            jobTokenFreq.set(token, (jobTokenFreq.get(token) || 0) + 1);
        }
    });

    const categories = {
        technicalSkills: [],
        toolsAndCloud: [],
        domainAndMethods: []
    };

    const allMatched = [];
    const allMissing = [];

    // Check predefined taxonomies
    Object.keys(TAXONOMY).forEach(catKey => {
        TAXONOMY[catKey].forEach(skill => {
            const skillRegex = new RegExp(`\\b${escapeRegExp(skill)}\\b`, 'i');
            const inJob = skillRegex.test(jobLower);

            if (inJob) {
                // Count occurrences in resume
                const resumeMatches = resumeLower.match(new RegExp(`\\b${escapeRegExp(skill)}\\b`, 'gi')) || [];
                const count = resumeMatches.length;
                const isMatched = count > 0;

                const item = {
                    name: skill,
                    category: catKey,
                    matched: isMatched,
                    frequency: count
                };

                categories[catKey].push(item);

                if (isMatched) {
                    allMatched.push(item);
                } else {
                    allMissing.push(item);
                }
            }
        });
    });

    // Also pick high-frequency domain keywords from Job Description not already in taxonomy
    const taxonomySet = new Set([
        ...TAXONOMY.technicalSkills,
        ...TAXONOMY.toolsAndCloud,
        ...TAXONOMY.domainAndMethods
    ]);

    Array.from(jobTokenFreq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .forEach(([token, freq]) => {
            if (!taxonomySet.has(token) && token.length > 3) {
                const resumeMatches = resumeLower.match(new RegExp(`\\b${escapeRegExp(token)}\\b`, 'gi')) || [];
                const count = resumeMatches.length;
                const isMatched = count > 0;

                const item = {
                    name: token,
                    category: 'domainAndMethods',
                    matched: isMatched,
                    frequency: count
                };

                // Avoid duplicates
                if (!categories.domainAndMethods.some(i => i.name === token)) {
                    categories.domainAndMethods.push(item);
                    if (isMatched) allMatched.push(item);
                    else allMissing.push(item);
                }
            }
        });

    return { categories, allMatched, allMissing };
}

function evaluateResumeQuality(resumeText) {
    const text = resumeText.toLowerCase();

    // 1. Contact Information
    const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(resumeText);
    const hasPhone = /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(resumeText);
    const hasLinkedIn = /linkedin\.com\/in\/|github\.com\//i.test(resumeText);
    const contactPassed = hasEmail && (hasPhone || hasLinkedIn);

    // 2. Education Section
    const educationPassed = /\b(education|bachelor|master|degree|university|college|b\.tech|b\.e|gpa|diploma)\b/i.test(text);

    // 3. Experience Section
    const experiencePassed = /\b(experience|work history|employment|career|professional experience)\b/i.test(text);

    // 4. Skills Section
    const skillsSectionPassed = /\b(skills|technical skills|technologies|competencies|proficiencies)\b/i.test(text);

    // 5. Action Verbs
    let actionVerbCount = 0;
    const foundVerbs = [];
    ACTION_VERBS.forEach(verb => {
        if (new RegExp(`\\b${verb}\\b`, 'i').test(text)) {
            actionVerbCount++;
            foundVerbs.push(verb);
        }
    });

    // 6. Quantifiable Metrics (Percentages, Numbers, Currencies, Multipliers)
    const metricMatches = resumeText.match(new RegExp(METRIC_REGEX_PATTERN, 'gi')) || [];
    const metricCount = metricMatches.length;

    // Calculate section completeness score (0 to 100)
    let sectionsScore = 0;
    if (contactPassed) sectionsScore += 25;
    if (educationPassed) sectionsScore += 25;
    if (experiencePassed) sectionsScore += 25;
    if (skillsSectionPassed) sectionsScore += 25;

    return {
        contact: { passed: contactPassed, email: hasEmail, phone: hasPhone, link: hasLinkedIn },
        education: { passed: educationPassed },
        experience: { passed: experiencePassed },
        skills: { passed: skillsSectionPassed },
        actionVerbs: { count: actionVerbCount, found: foundVerbs },
        metrics: { count: metricCount, found: metricMatches.slice(0, 5) },
        sectionsScore
    };
}

function calculateATSScoreBreakdown(matchedCount, totalKeywords, quality) {
    if (totalKeywords === 0) {
        return { keywordPts: 0, skillsPts: 0, sectionPts: 0, impactPts: 0, total: 0 };
    }

    const keywordRatio = Math.min(1, matchedCount / totalKeywords);
    const keywordPts = Math.round(keywordRatio * 50);
    const skillsPts = Math.round(keywordRatio * 25);
    const sectionPts = Math.round((quality.sectionsScore / 100) * 15);

    const verbRatio = Math.min(1, quality.actionVerbs.count / 6);
    const metricRatio = Math.min(1, quality.metrics.count / 4);
    const impactPts = Math.round((verbRatio * 5) + (metricRatio * 5));

    const rawTotal = Math.round((keywordRatio * 50) + (keywordRatio * 25) + ((quality.sectionsScore / 100) * 15) + ((verbRatio * 5) + (metricRatio * 5)));
    const total = Math.max(5, Math.min(98, rawTotal));

    return { keywordPts, skillsPts, sectionPts, impactPts, total };
}

function calculateATSScore(matchedCount, totalKeywords, quality) {
    return calculateATSScoreBreakdown(matchedCount, totalKeywords, quality).total;
}

function generatePersonalizedSuggestions(score, allMissing, quality) {
    const suggestions = [];

    // Priority 1: Critical Missing Keywords
    if (allMissing.length > 0) {
        const topMissing = allMissing.slice(0, 5).map(item => `"${item.name}"`).join(', ');
        suggestions.push({
            priority: 'high',
            tag: 'Critical Keyword Alignment',
            title: `Integrate High-Priority Job Keywords (${topMissing})`,
            body: `These core terms appear prominently in the target job requirements but were not detected in your resume document.`,
            example: `<strong>Optimization Tip:</strong> Incorporate these terms naturally in your Professional Summary and Experience bullet points where you have authentic relevant experience.`
        });
    }

    // Priority 2: Action Verbs & Measurable Metrics
    if (quality.metrics.count < 3) {
        suggestions.push({
            priority: 'medium',
            tag: 'Quantifiable Results',
            title: 'Add Concrete Metrics and Measurable Achievements',
            body: 'ATS parsers and recruiters prioritize resumes with measurable results over passive responsibility lists.',
            example: `<strong>Example Revision:</strong> Instead of <em>"Managed website maintenance and bug fixing"</em>, write <em>"Resolved 40+ high-priority software tickets per sprint, reducing customer-reported bug latency by 25%."</em>`
        });
    }

    if (quality.actionVerbs.count < 5) {
        suggestions.push({
            priority: 'medium',
            tag: 'Impact Language',
            title: 'Strengthen Bullet Points with High-Impact Action Verbs',
            body: 'Begin your experience statements with clear action verbs (e.g. "Architected", "Engineered", "Spearheaded", "Optimized") rather than passive phrasing.',
            example: `<strong>Example:</strong> Replace <em>"Was responsible for database design"</em> with <em>"Engineered relational PostgreSQL schemas and optimized queries to sustain 10x traffic growth."</em>`
        });
    }

    // Priority 3: Structural Section Integrity
    if (!quality.contact.passed) {
        suggestions.push({
            priority: 'high',
            tag: 'Contact Information',
            title: 'Verify Header Contact Information',
            body: 'Ensure your email address, phone number, and LinkedIn/GitHub profile URLs are clearly accessible in standard text format at the top of your resume.',
            example: `<strong>ATS Formatting Tip:</strong> Avoid placing contact info inside image headers or complex multi-column frames that some parsers bypass.`
        });
    }

    if (!quality.skills.passed) {
        suggestions.push({
            priority: 'medium',
            tag: 'Section Structure',
            title: 'Add a Dedicated "Technical Skills" Section',
            body: 'A dedicated Skills section categorized into Languages, Frameworks, and Tools allows ATS automated scanners to index your competencies directly.',
            example: `<strong>Recommended Layout:</strong> Use clean bold headings: <em>Languages: ... | Frameworks: ... | Tools & Cloud: ...</em>`
        });
    }

    if (suggestions.length === 0 || score >= 85) {
        suggestions.push({
            priority: 'info',
            tag: 'Strong Match',
            title: 'Resume is Well-Aligned with this Role',
            body: 'Your resume shows strong keyword overlap and balanced structure. Ensure your formatting remains simple and free of text boxes or non-standard tables before final submission.',
            example: `<strong>Final Polish:</strong> Proofread for clear dates and role titles that match industry standards.`
        });
    }

    return suggestions;
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getActiveResumeText() {
    let resume = STATE.resumeText.trim();
    if (!resume) {
        const textEl = document.getElementById('resume');
        if (textEl && textEl.value.trim()) resume = textEl.value.trim();
    }
    return resume;
}

function computeAxisScores(categories, allMatched, totalKeywords, quality) {
    const overallPct = totalKeywords > 0 ? Math.round((allMatched.length / totalKeywords) * 100) : 0;
    const catPct = (arr) => {
        if (!arr || arr.length === 0) return overallPct;
        const matched = arr.filter(i => i.matched).length;
        return Math.round((matched / arr.length) * 100);
    };

    const verbScore = Math.min(1, quality.actionVerbs.count / 6) * 50;
    const metricScore = Math.min(1, quality.metrics.count / 4) * 50;

    return {
        tech: catPct(categories.technicalSkills),
        tools: catPct(categories.toolsAndCloud),
        domain: catPct(categories.domainAndMethods),
        structure: quality.sectionsScore,
        impact: Math.round(verbScore + metricScore)
    };
}

function evaluateResumeAgainstJob(resumeText, jobText, cachedQuality = null) {
    const { categories, allMatched, allMissing } = extractKeywordsWithTaxonomy(resumeText, jobText);
    const totalKeywords = allMatched.length + allMissing.length;
    const quality = cachedQuality || evaluateResumeQuality(resumeText);
    const scoreBreakdown = calculateATSScoreBreakdown(allMatched.length, totalKeywords, quality);
    const axisScores = computeAxisScores(categories, allMatched, totalKeywords, quality);

    return {
        categories,
        allMatched,
        allMissing,
        totalKeywords,
        quality,
        score: scoreBreakdown.total,
        scoreBreakdown,
        axisScores
    };
}

// ==========================================================================
// 9. EXECUTION & RESULTS DASHBOARD RENDERING
// ==========================================================================

function analyzeResume() {
    const resume = getActiveResumeText();
    const job = document.getElementById('jobDesc').value.trim();
    const roleName = document.getElementById('targetRoleName').value.trim() || 'Target Position';

    if (!resume) {
        showToast('Please upload your resume file or paste your resume text.', 'error');
        document.getElementById('workspace').scrollIntoView({ behavior: 'smooth' });
        return;
    }

    if (!job) {
        showToast('Please enter the target job description to run ATS analysis.', 'error');
        document.getElementById('jobDesc').focus();
        return;
    }

    // Disable button & Show analysis skeleton overlay
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingSection = document.getElementById('loadingSection');
    const loadingStepText = document.getElementById('loadingStepText');
    const loadingProgressFill = document.getElementById('loadingProgressFill');

    if (analyzeBtn) analyzeBtn.disabled = true;
    if (loadingSection) loadingSection.style.display = 'flex';

    // Simulated multi-stage deterministic analysis animation
    let step = 0;
    const steps = [
        { text: 'Parsing document structure and tokenizing content...', progress: '25%' },
        { text: 'Extracting technical competencies & comparing keyword density...', progress: '55%' },
        { text: 'Evaluating section completeness and quantifiable impact...', progress: '85%' },
        { text: 'Finalizing ATS score and generating recommendations...', progress: '100%' }
    ];

    const stepInterval = setInterval(() => {
        if (step < steps.length) {
            if (loadingStepText) loadingStepText.textContent = steps[step].text;
            if (loadingProgressFill) loadingProgressFill.style.width = steps[step].progress;
            step++;
        } else {
            clearInterval(stepInterval);
            finishAnalysis(resume, job, roleName);
        }
    }, 280);
}

function finishAnalysis(resume, job, roleName) {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingSection = document.getElementById('loadingSection');

    if (analyzeBtn) analyzeBtn.disabled = false;
    if (loadingSection) loadingSection.style.display = 'none';

    const evaluation = evaluateResumeAgainstJob(resume, job);
    const { categories, allMatched, allMissing, totalKeywords, quality, score, scoreBreakdown, axisScores } = evaluation;

    // Actionable recommendations
    const suggestions = generatePersonalizedSuggestions(score, allMissing, quality);

    // Gap-Based Mock Interview & Cross-Question Generator (#6)
    const interviewPrep = generateInterviewPrepKit(resume, job, evaluation, roleName);

    // Company-Specific Auto-Tailored Resume Generator (#7)
    const tailoredResume = generateCompanyTailoredResume(resume, job, evaluation, roleName);

    // Store state
    STATE.lastResumeText = resume;
    STATE.lastJobText = job;
    STATE.activeInterviewFilter = 'all';
    STATE.practicedQuestions = {};
    STATE.lastAnalysis = {
        roleName,
        score,
        scoreBreakdown,
        matchedCount: allMatched.length,
        missingCount: allMissing.length,
        totalKeywords,
        categories,
        allMatched,
        allMissing,
        quality,
        axisScores,
        suggestions,
        interviewPrep,
        tailoredResume,
        timestamp: new Date()
    };

    // Save to local scan history
    saveScanToHistory({
        id: 'scan_' + Date.now(),
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        roleName,
        score,
        matchedCount: allMatched.length,
        missingCount: allMissing.length,
        fileName: STATE.uploadedFile ? STATE.uploadedFile.name : 'Pasted Resume Text'
    });

    // Render Results Dashboard
    renderResultsDashboard(STATE.lastAnalysis);

    // Also refresh Best-Fit Company Leaderboard silently below results
    compareAllCompanies(false);

    // Smooth scroll to results
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });

    showToast('ATS Analysis complete!', 'success');
}

function renderResultsDashboard(data) {
    const { score, matchedCount, missingCount, quality, categories, suggestions, roleName } = data;

    // Top meta
    const reportMeta = document.getElementById('reportMetaText');
    if (reportMeta) {
        reportMeta.textContent = `Target Role: "${roleName}" • Evaluated ${new Date().toLocaleDateString()} • Pure Local Processing`;
    }

    const printDate = document.getElementById('printDate');
    if (printDate) {
        printDate.textContent = new Date().toLocaleString();
    }

    // 1. Score Gauge Animation
    const scoreValEl = document.getElementById('scoreValue');
    const circleFill = document.getElementById('scoreCircleFill');
    const scorePill = document.getElementById('scoreGradePill');
    const scoreStatus = document.getElementById('scoreStatus');

    if (scoreValEl) scoreValEl.textContent = `${score}%`;

    // Circumference for r=66 is ~414.69
    const circumference = 414.69;
    const offset = circumference - (score / 100) * circumference;
    if (circleFill) {
        circleFill.style.strokeDashoffset = offset;
        // Color transition based on score
        if (score >= 80) circleFill.style.stroke = 'var(--success)';
        else if (score >= 60) circleFill.style.stroke = 'var(--primary)';
        else if (score >= 40) circleFill.style.stroke = 'var(--warning)';
        else circleFill.style.stroke = 'var(--danger)';
    }

    // Status message & pill
    if (score >= 80) {
        scorePill.textContent = '🌟 Strong Match';
        scorePill.style.background = 'var(--success-bg)';
        scorePill.style.color = 'var(--success-text)';
        scoreStatus.textContent = 'Your resume aligns exceptionally well with the target role qualifications.';
    } else if (score >= 65) {
        scorePill.textContent = '✨ Good Candidate Match';
        scorePill.style.background = 'var(--primary-light)';
        scorePill.style.color = 'var(--primary)';
        scoreStatus.textContent = 'Solid baseline match. Adding a few targeted keywords will elevate your application.';
    } else if (score >= 45) {
        scorePill.textContent = '⚠️ Moderate Match';
        scorePill.style.background = 'var(--warning-bg)';
        scorePill.style.color = 'var(--warning-text)';
        scoreStatus.textContent = 'Missing key skills and tools requested in the job description.';
    } else {
        scorePill.textContent = '❌ Needs Optimization';
        scorePill.style.background = 'var(--danger-bg)';
        scorePill.style.color = 'var(--danger-text)';
        scoreStatus.textContent = 'Low keyword overlap detected. Tailor your resume before applying.';
    }

    // 2. Metric Tiles
    document.getElementById('matchedCount').textContent = matchedCount;
    document.getElementById('missingCount').textContent = missingCount;
    document.getElementById('sectionHealthValue').textContent = `${quality.sectionsScore}%`;
    document.getElementById('actionVerbCount').textContent = `${quality.actionVerbs.count + quality.metrics.count}`;

    // Filter counts
    const totalKeywords = data.totalKeywords;
    document.getElementById('countAllKeywords').textContent = totalKeywords;
    document.getElementById('countMatchedKeywords').textContent = matchedCount;
    document.getElementById('countMissingKeywords').textContent = missingCount;

    // 3. Render Categorized Keywords
    renderKeywordTags(categories, STATE.activeKeywordFilter);

    // 4. Render Skills Presence Comparison
    renderSkillsComparison(categories);

    // 5. Render Quality Checklist
    renderQualityChecklist(quality);

    // 6. Render Recommendations
    renderRecommendations(suggestions);

    // 7. Render 5-Axis Skill Radar Chart (#4)
    renderSkillRadarChart(data.axisScores);

    // 8. Render Score Waterfall Breakdown
    renderScoreWaterfall(data);

    // 9. Render Interactive 3D Skill Galaxy
    render3DSkillGalaxy(data);

    // 10. Render ATS X-Ray Highlighter (#2)
    renderAtsXrayView(STATE.lastResumeText, data);

    // 11. Initialize What-If Score Simulator (#3)
    initSimulator(STATE.lastResumeText, data);

    // 12. Render Company-Specific Auto-Tailored Resume Builder (#7)
    renderCompanyResumeBuilder(data);

    // 13. Render Gap-Based Interview & Viva Prep Kit (#6)
    renderInterviewPrepKit(data);
}

function renderKeywordTags(categories, filter = 'all') {
    const groupContainers = [
        { key: 'technicalSkills', countEl: 'techSkillsCount', tagsEl: 'techSkillsTags' },
        { key: 'toolsAndCloud', countEl: 'toolsCount', tagsEl: 'toolsTags' },
        { key: 'domainAndMethods', countEl: 'domainCount', tagsEl: 'domainTags' }
    ];

    groupContainers.forEach(group => {
        const items = categories[group.key] || [];
        const filtered = items.filter(item => {
            if (filter === 'matched') return item.matched;
            if (filter === 'missing') return !item.matched;
            return true;
        });

        const countEl = document.getElementById(group.countEl);
        if (countEl) countEl.textContent = `${filtered.length} items`;

        const tagsEl = document.getElementById(group.tagsEl);
        if (!tagsEl) return;

        if (filtered.length === 0) {
            tagsEl.innerHTML = `<span style="font-size:0.82rem; color:var(--text-muted);">No keywords in this category for selected filter.</span>`;
            return;
        }

        tagsEl.innerHTML = filtered.map(item => {
            const statusClass = item.matched ? 'matched' : 'missing';
            const freqBadge = item.matched && item.frequency > 1 ? `<span class="kw-freq">×${item.frequency}</span>` : '';
            const icon = item.matched ? '✓' : '✕';
            return `<span class="kw-tag ${statusClass}" title="${item.matched ? `Found ${item.frequency} times in resume` : 'Not identified in resume'}">
                <span>${icon} ${item.name}</span>
                ${freqBadge}
            </span>`;
        }).join('');
    });
}

function filterKeywords(filterType) {
    STATE.activeKeywordFilter = filterType;

    const btnAll = document.getElementById('btnFilterAll');
    const btnMatched = document.getElementById('btnFilterMatched');
    const btnMissing = document.getElementById('btnFilterMissing');

    [btnAll, btnMatched, btnMissing].forEach(btn => btn && btn.classList.remove('active'));

    if (filterType === 'all' && btnAll) btnAll.classList.add('active');
    if (filterType === 'matched' && btnMatched) btnMatched.classList.add('active');
    if (filterType === 'missing' && btnMissing) btnMissing.classList.add('active');

    if (STATE.lastAnalysis) {
        renderKeywordTags(STATE.lastAnalysis.categories, filterType);
    }
}

function renderSkillsComparison(categories) {
    const listEl = document.getElementById('skillsComparisonList');
    if (!listEl) return;

    // Combine top technical and domain skills
    const combined = [
        ...categories.technicalSkills,
        ...categories.toolsAndCloud,
        ...categories.domainAndMethods
    ].slice(0, 10);

    if (combined.length === 0) {
        listEl.innerHTML = `<p style="font-size:0.88rem; color:var(--text-muted); padding:10px;">No specific skills identified in job description.</p>`;
        return;
    }

    listEl.innerHTML = combined.map(skill => {
        const isFound = skill.matched;
        return `<div class="skill-row">
            <div class="skill-name-col">
                <span style="color: ${isFound ? 'var(--success)' : 'var(--text-muted)'}; font-size:1.1rem;">
                    ${isFound ? '✓' : '○'}
                </span>
                <span>${skill.name}</span>
            </div>
            <div>
                <span class="skill-status-pill ${isFound ? 'found' : 'not-found'}">
                    ${isFound ? 'Identified in Resume' : 'Not identified in document'}
                </span>
            </div>
        </div>`;
    }).join('');
}

function renderQualityChecklist(quality) {
    const checklistEl = document.getElementById('resumeChecklist');
    if (!checklistEl) return;

    const checks = [
        {
            title: 'Contact Information',
            passed: quality.contact.passed,
            desc: quality.contact.passed ? 'Email address and phone / profile links clearly identified.' : 'Missing essential contact info (email/phone/LinkedIn).'
        },
        {
            title: 'Education Section',
            passed: quality.education.passed,
            desc: quality.education.passed ? 'Standard education credentials and degrees detected.' : 'No standard Education heading or degrees detected.'
        },
        {
            title: 'Professional Experience',
            passed: quality.experience.passed,
            desc: quality.experience.passed ? 'Work history and career progression sections identified.' : 'Experience section heading is missing or unformatted.'
        },
        {
            title: 'Dedicated Skills Section',
            passed: quality.skills.passed,
            desc: quality.skills.passed ? 'Skills block indexed cleanly for automated ATS filtering.' : 'Recommend adding an explicit "Technical Skills" section.'
        },
        {
            title: 'Action Verbs Density',
            passed: quality.actionVerbs.count >= 4,
            desc: `${quality.actionVerbs.count} strong action verbs found (e.g. ${quality.actionVerbs.found.slice(0, 3).join(', ') || 'none'}).`
        },
        {
            title: 'Quantifiable Metrics & Numbers',
            passed: quality.metrics.count >= 2,
            desc: quality.metrics.count >= 2 ? `${quality.metrics.count} measurable data points/percentages detected.` : 'Add quantifiable metrics (e.g. %, $, numbers) to highlight impact.'
        }
    ];

    checklistEl.innerHTML = checks.map(item => {
        const iconClass = item.passed ? 'pass' : 'warn';
        const iconSymbol = item.passed ? '✓' : '!';
        return `<div class="check-item">
            <div class="check-icon ${iconClass}">${iconSymbol}</div>
            <div class="check-content">
                <div class="check-title">${item.title}</div>
                <div class="check-desc">${item.desc}</div>
            </div>
        </div>`;
    }).join('');
}

function renderRecommendations(suggestions) {
    const container = document.getElementById('suggestionsContainer');
    if (!container) return;

    if (suggestions.length === 0) {
        container.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem;">No specific recommendations generated.</p>`;
        return;
    }

    container.innerHTML = suggestions.map(rec => {
        return `<div class="rec-card priority-${rec.priority}">
            <div class="rec-header">
                <span class="rec-tag">${rec.tag}</span>
            </div>
            <h4 class="rec-title">${rec.title}</h4>
            <p class="rec-body">${rec.body}</p>
            ${rec.example ? `<div class="rec-example">${rec.example}</div>` : ''}
        </div>`;
    }).join('');
}

// ==========================================================================
// 9B. FEATURE #4: 5-AXIS SKILL RADAR CHART
// ==========================================================================

function renderSkillRadarChart(axisScores) {
    const svgContainer = document.getElementById('radarChartContainer');
    const listContainer = document.getElementById('radarMetricsList');
    if (!svgContainer || !listContainer || !axisScores) return;

    const axes = [
        { key: 'tech', label: 'Tech Stack', value: axisScores.tech, desc: 'Programming languages & core frameworks' },
        { key: 'tools', label: 'Cloud & Tools', value: axisScores.tools, desc: 'DevOps, databases, CI/CD & platforms' },
        { key: 'domain', label: 'Domain Fit', value: axisScores.domain, desc: 'Architecture, testing & methodology terms' },
        { key: 'structure', label: 'Structure', value: axisScores.structure, desc: 'Contact, education, experience & skills blocks' },
        { key: 'impact', label: 'Impact', value: axisScores.impact, desc: 'Action verbs & measurable numbers/metrics' }
    ];

    const cx = 160;
    const cy = 140;
    const maxR = 92;
    const levels = [25, 50, 75, 100];
    const angleStep = (Math.PI * 2) / axes.length;
    const startAngle = -Math.PI / 2;

    const getPoint = (index, pct, radiusScale = 1) => {
        const angle = startAngle + index * angleStep;
        const r = (pct / 100) * maxR * radiusScale;
        return {
            x: +(cx + r * Math.cos(angle)).toFixed(1),
            y: +(cy + r * Math.sin(angle)).toFixed(1)
        };
    };

    const gridPolygons = levels.map(lvl => {
        const pts = axes.map((_, i) => {
            const p = getPoint(i, lvl);
            return `${p.x},${p.y}`;
        }).join(' ');
        return `<polygon class="radar-grid-ring" points="${pts}" />`;
    }).join('');

    const spokeLines = axes.map((_, i) => {
        const p = getPoint(i, 100);
        return `<line class="radar-spoke" x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" />`;
    }).join('');

    const dataPts = axes.map((ax, i) => getPoint(i, Math.max(8, ax.value)));
    const dataPolygonPts = dataPts.map(p => `${p.x},${p.y}`).join(' ');

    const vertexCircles = dataPts.map((p, i) => {
        return `<circle class="radar-dot" cx="${p.x}" cy="${p.y}" r="4.5">
            <title>${axes[i].label}: ${axes[i].value}%</title>
        </circle>`;
    }).join('');

    const axisLabels = axes.map((ax, i) => {
        const p = getPoint(i, 100, 1.26);
        let anchor = 'middle';
        if (p.x < cx - 18) anchor = 'end';
        else if (p.x > cx + 18) anchor = 'start';
        return `<text class="radar-axis-label" x="${p.x}" y="${p.y}" text-anchor="${anchor}" dominant-baseline="middle">${ax.label} (${ax.value}%)</text>`;
    }).join('');

    svgContainer.innerHTML = `
        <svg class="radar-svg" viewBox="0 0 320 280" role="img" aria-label="5-Axis Skill Radar Chart">
            ${gridPolygons}
            ${spokeLines}
            <polygon class="radar-data-poly" points="${dataPolygonPts}" />
            ${vertexCircles}
            ${axisLabels}
        </svg>
    `;

    listContainer.innerHTML = axes.map(ax => {
        const barColor = ax.value >= 75 ? 'var(--success)' : ax.value >= 50 ? 'var(--primary)' : 'var(--warning)';
        return `<div class="radar-pillar-item">
            <div class="radar-pillar-top">
                <span class="radar-pillar-name">${ax.label}</span>
                <span class="radar-pillar-val" style="color:${barColor}">${ax.value}%</span>
            </div>
            <div class="radar-pillar-track">
                <div class="radar-pillar-fill" style="width:${ax.value}%; background:${barColor};"></div>
            </div>
            <span class="radar-pillar-desc">${ax.desc}</span>
        </div>`;
    }).join('');
}

// ==========================================================================
// 9B-2. VISUAL SCORE WATERFALL & INTERACTIVE 3D SKILL GALAXY
// ==========================================================================

function renderScoreWaterfall(data) {
    const totalPill = document.getElementById('waterfallTotalPill');
    const stackedBar = document.getElementById('waterfallStackedBar');
    const grid = document.getElementById('waterfallPillarsGrid');
    if (!totalPill || !stackedBar || !grid || !data || !data.scoreBreakdown) return;

    const sb = data.scoreBreakdown;
    const pillars = [
        {
            label: 'Keyword Density',
            earned: sb.keywordPts,
            max: 50,
            color: '#6366f1',
            hint: `${data.matchedCount}/${data.totalKeywords} JD terms matched`
        },
        {
            label: 'Skills Presence',
            earned: sb.skillsPts,
            max: 25,
            color: '#10b981',
            hint: 'Core role competency overlap'
        },
        {
            label: 'Section Structure',
            earned: sb.sectionPts,
            max: 15,
            color: '#3b82f6',
            hint: `${data.quality.sectionsScore}% standard ATS blocks`
        },
        {
            label: 'Impact & Metrics',
            earned: sb.impactPts,
            max: 10,
            color: '#8b5cf6',
            hint: `${data.quality.actionVerbs.count} verbs, ${data.quality.metrics.count} metrics`
        }
    ];

    totalPill.textContent = `${sb.total} / 100 pts`;

    const earnedSum = pillars.reduce((acc, p) => acc + p.earned, 0);
    const gapPts = Math.max(0, 100 - earnedSum);

    stackedBar.innerHTML = pillars.map(p => {
        if (p.earned <= 0) return '';
        return `<div class="waterfall-seg" style="width:${p.earned}%; background:${p.color};" title="${p.label}: ${p.earned}/${p.max} pts">
            ${p.earned >= 7 ? `<span>${p.earned}</span>` : ''}
        </div>`;
    }).join('') + (gapPts > 0
        ? `<div class="waterfall-seg gap" style="width:${gapPts}%;" title="Remaining room for improvement: ${gapPts} pts">${gapPts >= 10 ? `<span>-${gapPts} gap</span>` : ''}</div>`
        : '');

    grid.innerHTML = pillars.map(p => {
        const pct = Math.round((p.earned / p.max) * 100);
        const lost = p.max - p.earned;
        return `<div class="waterfall-pillar-card">
            <div class="wf-card-top">
                <span class="wf-dot" style="background:${p.color};"></span>
                <span class="wf-title">${p.label}</span>
                <span class="wf-pts">${p.earned} / ${p.max}</span>
            </div>
            <div class="wf-track">
                <div class="wf-fill" style="width:${pct}%; background:${p.color};"></div>
            </div>
            <div class="wf-footer">
                <span>${p.hint}</span>
                <span class="wf-lost">${lost > 0 ? `-${lost} pts` : 'Maxed!'}</span>
            </div>
        </div>`;
    }).join('');
}

const GALAXY_STATE = {
    nodes: [],
    projected: [],
    rotX: 0.28,
    rotY: 0.4,
    zoom: 1,
    isSpinning: true,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    hoverNode: null,
    filter: 'all',
    animId: null,
    listenersBound: false
};

function setGalaxyFilter(filterType) {
    GALAXY_STATE.filter = filterType;
    const btnAll = document.getElementById('btnGalaxyAll');
    const btnMatch = document.getElementById('btnGalaxyMatched');
    const btnMiss = document.getElementById('btnGalaxyMissing');
    [btnAll, btnMatch, btnMiss].forEach(b => b && b.classList.remove('active'));
    if (filterType === 'all' && btnAll) btnAll.classList.add('active');
    if (filterType === 'matched' && btnMatch) btnMatch.classList.add('active');
    if (filterType === 'missing' && btnMiss) btnMiss.classList.add('active');

    if (STATE.lastAnalysis) {
        buildGalaxyNodes(STATE.lastAnalysis);
    }
}

function toggleGalaxySpin() {
    GALAXY_STATE.isSpinning = !GALAXY_STATE.isSpinning;
    const btn = document.getElementById('btnGalaxySpin');
    if (btn) btn.textContent = GALAXY_STATE.isSpinning ? 'Pause Spin' : 'Resume Spin';
}

function resetGalaxyCamera() {
    GALAXY_STATE.rotX = 0.28;
    GALAXY_STATE.rotY = 0.4;
    GALAXY_STATE.zoom = 1;
    GALAXY_STATE.isSpinning = true;
    const btn = document.getElementById('btnGalaxySpin');
    if (btn) btn.textContent = 'Pause Spin';
}

function buildGalaxyNodes(data) {
    const matched = (data.allMatched || []).map(k => ({ ...k, status: 'matched' }));
    const missing = (data.allMissing || []).map(k => ({ ...k, status: 'missing' }));

    let pool = [];
    if (GALAXY_STATE.filter === 'matched') pool = matched;
    else if (GALAXY_STATE.filter === 'missing') pool = missing;
    else pool = [...matched, ...missing];

    pool = pool.slice(0, 34);
    const n = Math.max(1, pool.length);
    const radius = 135;

    const nodes = [{
        name: 'ATS CORE',
        status: 'core',
        frequency: data.score,
        x: 0,
        y: 0,
        z: 0,
        baseR: 18
    }];

    // Fibonacci sphere distribution for balanced 3D orbit
    pool.forEach((item, i) => {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = item.status === 'matched' ? radius * 0.92 : radius * 1.08;
        nodes.push({
            name: item.name,
            status: item.status,
            category: item.category,
            frequency: item.frequency || 0,
            x: r * Math.sin(phi) * Math.cos(theta),
            y: r * Math.sin(phi) * Math.sin(theta),
            z: r * Math.cos(phi),
            baseR: item.status === 'matched' ? 8.5 : 7.2
        });
    });

    GALAXY_STATE.nodes = nodes;
}

function bindGalaxyEvents(canvas) {
    if (GALAXY_STATE.listenersBound) return;
    GALAXY_STATE.listenersBound = true;

    const tooltip = document.getElementById('galaxyTooltip');

    const getCanvasPos = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        return { x: clientX - rect.left, y: clientY - rect.top };
    };

    canvas.addEventListener('mousedown', (e) => {
        GALAXY_STATE.isDragging = true;
        GALAXY_STATE.lastX = e.clientX;
        GALAXY_STATE.lastY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
        if (GALAXY_STATE.isDragging) {
            const dx = e.clientX - GALAXY_STATE.lastX;
            const dy = e.clientY - GALAXY_STATE.lastY;
            GALAXY_STATE.rotY += dx * 0.008;
            GALAXY_STATE.rotX += dy * 0.008;
            GALAXY_STATE.lastX = e.clientX;
            GALAXY_STATE.lastY = e.clientY;
            return;
        }
    });

    window.addEventListener('mouseup', () => {
        GALAXY_STATE.isDragging = false;
    });

    canvas.addEventListener('mousemove', (e) => {
        if (GALAXY_STATE.isDragging) return;
        const pos = getCanvasPos(e.clientX, e.clientY);
        let hit = null;
        for (let i = GALAXY_STATE.projected.length - 1; i >= 0; i--) {
            const p = GALAXY_STATE.projected[i];
            const dist = Math.hypot(pos.x - p.sx, pos.y - p.sy);
            if (dist <= p.sr + 8) {
                hit = p;
                break;
            }
        }
        GALAXY_STATE.hoverNode = hit ? hit.node : null;
        canvas.style.cursor = hit ? 'pointer' : 'grab';

        if (tooltip) {
            if (hit) {
                const n = hit.node;
                const badge = n.status === 'core'
                    ? `Overall ATS Match: ${n.frequency}%`
                    : n.status === 'matched'
                        ? `Matched in Resume${n.frequency > 1 ? ` (×${n.frequency})` : ''}`
                        : 'Missing from Resume';
                tooltip.innerHTML = `<strong>${escapeHtml(n.name)}</strong><span>${badge}</span>`;
                tooltip.style.display = 'flex';
                tooltip.style.left = `${Math.min(canvas.clientWidth - 170, Math.max(10, pos.x + 12))}px`;
                tooltip.style.top = `${Math.max(10, pos.y - 36)}px`;
            } else {
                tooltip.style.display = 'none';
            }
        }
    });

    canvas.addEventListener('mouseleave', () => {
        GALAXY_STATE.hoverNode = null;
        if (tooltip) tooltip.style.display = 'none';
    });

    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.08 : 0.08;
        GALAXY_STATE.zoom = Math.max(0.65, Math.min(1.75, GALAXY_STATE.zoom + delta));
    }, { passive: false });

    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            GALAXY_STATE.isDragging = true;
            GALAXY_STATE.lastX = e.touches[0].clientX;
            GALAXY_STATE.lastY = e.touches[0].clientY;
        }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
        if (GALAXY_STATE.isDragging && e.touches.length === 1) {
            const dx = e.touches[0].clientX - GALAXY_STATE.lastX;
            const dy = e.touches[0].clientY - GALAXY_STATE.lastY;
            GALAXY_STATE.rotY += dx * 0.009;
            GALAXY_STATE.rotX += dy * 0.009;
            GALAXY_STATE.lastX = e.touches[0].clientX;
            GALAXY_STATE.lastY = e.touches[0].clientY;
        }
    }, { passive: true });

    canvas.addEventListener('touchend', () => {
        GALAXY_STATE.isDragging = false;
    });
}

function render3DSkillGalaxy(data) {
    const canvas = document.getElementById('skillGalaxyCanvas');
    if (!canvas || !data) return;

    buildGalaxyNodes(data);
    bindGalaxyEvents(canvas);

    if (GALAXY_STATE.animId) {
        cancelAnimationFrame(GALAXY_STATE.animId);
    }

    const drawFrame = () => {
        const width = canvas.clientWidth || 680;
        const height = 380;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
        }

        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (GALAXY_STATE.isSpinning && !GALAXY_STATE.isDragging) {
            GALAXY_STATE.rotY += 0.0045;
            GALAXY_STATE.rotX += 0.0012;
        }

        const cosY = Math.cos(GALAXY_STATE.rotY);
        const sinY = Math.sin(GALAXY_STATE.rotY);
        const cosX = Math.cos(GALAXY_STATE.rotX);
        const sinX = Math.sin(GALAXY_STATE.rotX);
        const fov = 360 * GALAXY_STATE.zoom;
        const cx = width / 2;
        const cy = height / 2;

        // Draw subtle outer 3D orbital rings
        ctx.save();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 150 * GALAXY_STATE.zoom, 54 * GALAXY_STATE.zoom, GALAXY_STATE.rotX * 0.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy, 130 * GALAXY_STATE.zoom, 130 * GALAXY_STATE.zoom * Math.abs(Math.cos(GALAXY_STATE.rotX)), -0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const projected = GALAXY_STATE.nodes.map(node => {
            // Rotate around Y then X
            const x1 = node.x * cosY - node.z * sinY;
            const z1 = node.z * cosY + node.x * sinY;
            const y2 = node.y * cosX - z1 * sinX;
            const z2 = z1 * cosX + node.y * sinX;

            const scale = fov / (fov + z2 + 190);
            return {
                node,
                sx: cx + x1 * scale,
                sy: cy + y2 * scale,
                sz: z2,
                scale,
                sr: Math.max(3.5, node.baseR * scale * GALAXY_STATE.zoom)
            };
        });

        const coreProj = projected.find(p => p.node.status === 'core');

        // Sort back-to-front (painter's algorithm)
        projected.sort((a, b) => b.sz - a.sz);
        GALAXY_STATE.projected = projected;

        // Draw connecting 3D filaments from Core to Nodes
        if (coreProj) {
            projected.forEach(p => {
                if (p.node.status === 'core') return;
                const depthAlpha = Math.max(0.08, Math.min(0.42, (p.scale - 0.35) * 0.65));
                ctx.beginPath();
                ctx.moveTo(coreProj.sx, coreProj.sy);
                ctx.lineTo(p.sx, p.sy);
                ctx.strokeStyle = p.node.status === 'matched'
                    ? `rgba(16, 185, 129, ${depthAlpha})`
                    : `rgba(245, 158, 11, ${depthAlpha * 0.85})`;
                ctx.lineWidth = GALAXY_STATE.hoverNode === p.node ? 2 : 1;
                ctx.stroke();
            });
        }

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

        // Draw 3D shaded spheres + labels
        projected.forEach(p => {
            const n = p.node;
            const isHover = GALAXY_STATE.hoverNode === n;
            const alpha = n.status === 'core' ? 1 : Math.max(0.32, Math.min(1, p.scale * 1.1));

            let mainColor = '#6366f1';
            let lightColor = '#a5b4fc';
            let glowColor = 'rgba(99, 102, 241, 0.45)';
            if (n.status === 'matched') {
                mainColor = '#10b981';
                lightColor = '#6ee7b7';
                glowColor = 'rgba(16, 185, 129, 0.42)';
            } else if (n.status === 'missing') {
                mainColor = '#f59e0b';
                lightColor = '#fde68a';
                glowColor = 'rgba(245, 158, 11, 0.36)';
            }

            ctx.save();
            ctx.globalAlpha = alpha;
            if (isHover || n.status === 'core') {
                ctx.shadowColor = glowColor;
                ctx.shadowBlur = isHover ? 18 : 14;
            }

            const grad = ctx.createRadialGradient(
                p.sx - p.sr * 0.32,
                p.sy - p.sr * 0.32,
                p.sr * 0.15,
                p.sx,
                p.sy,
                p.sr
            );
            grad.addColorStop(0, lightColor);
            grad.addColorStop(1, mainColor);

            ctx.beginPath();
            ctx.arc(p.sx, p.sy, isHover ? p.sr * 1.25 : p.sr, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();

            if (isHover) {
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();
            }
            ctx.restore();

            // Label
            if (n.status === 'core' || p.scale > 0.62 || isHover) {
                ctx.save();
                ctx.globalAlpha = n.status === 'core' ? 1 : Math.max(0.45, Math.min(0.95, p.scale));
                ctx.font = n.status === 'core' ? '700 11px "Plus Jakarta Sans", sans-serif' : `${isHover ? '700' : '600'} 10.5px "Plus Jakarta Sans", sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
                ctx.fillText(n.name, p.sx, p.sy + p.sr + 12);
                ctx.restore();
            }
        });

        GALAXY_STATE.animId = requestAnimationFrame(drawFrame);
    };

    drawFrame();
}

function init3DTiltCards() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = document.querySelectorAll('.tilt-3d');
    cards.forEach(card => {
        if (card.dataset.tiltBound === '1') return;
        card.dataset.tiltBound = '1';

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            const rotateY = (x - 0.5) * 9;
            const rotateX = (0.5 - y) * 9;
            card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
            card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
            card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ==========================================================================
// 9C. FEATURE #2: ATS X-RAY RESUME HIGHLIGHTER
// ==========================================================================

function setXrayFilter(filterType) {
    STATE.activeXrayFilter = filterType;
    const btnAll = document.getElementById('btnXrayAll');
    const btnKw = document.getElementById('btnXrayKeywords');
    const btnImpact = document.getElementById('btnXrayImpact');

    [btnAll, btnKw, btnImpact].forEach(b => b && b.classList.remove('active'));
    if (filterType === 'all' && btnAll) btnAll.classList.add('active');
    if (filterType === 'keywords' && btnKw) btnKw.classList.add('active');
    if (filterType === 'impact' && btnImpact) btnImpact.classList.add('active');

    if (STATE.lastAnalysis && STATE.lastResumeText) {
        renderAtsXrayView(STATE.lastResumeText, STATE.lastAnalysis);
    }
}

function renderAtsXrayView(resumeText, data) {
    const box = document.getElementById('xrayResumeContent');
    if (!box || !resumeText) return;

    const kwCountEl = document.getElementById('xrayKwCount');
    const verbCountEl = document.getElementById('xrayVerbCount');
    const metricCountEl = document.getElementById('xrayMetricCount');

    const matches = [];
    const filter = STATE.activeXrayFilter;

    // Collect keyword matches
    if (filter === 'all' || filter === 'keywords') {
        const kwNames = (data.allMatched || [])
            .map(k => k.name)
            .sort((a, b) => b.length - a.length);

        kwNames.forEach(kw => {
            const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'gi');
            let m;
            while ((m = re.exec(resumeText)) !== null) {
                matches.push({ start: m.index, end: m.index + m[0].length, type: 'kw', label: 'Matched JD Keyword' });
                if (m[0].length === 0) break;
            }
        });
    }

    // Collect action verbs & quantifiable metrics
    let verbHits = 0;
    let metricHits = 0;
    if (filter === 'all' || filter === 'impact') {
        const verbRegex = new RegExp(`\\b(${ACTION_VERBS.join('|')})\\b`, 'gi');
        let vm;
        while ((vm = verbRegex.exec(resumeText)) !== null) {
            matches.push({ start: vm.index, end: vm.index + vm[0].length, type: 'verb', label: 'Impact Action Verb' });
        }

        const metricRegex = new RegExp(METRIC_REGEX_PATTERN, 'gi');
        let mm;
        while ((mm = metricRegex.exec(resumeText)) !== null) {
            matches.push({ start: mm.index, end: mm.index + mm[0].length, type: 'metric', label: 'Quantifiable Metric' });
        }
    }

    // Priority: kw > metric > verb, then earlier start, then longer match
    const priorityMap = { kw: 3, metric: 2, verb: 1 };
    matches.sort((a, b) => {
        if (a.start !== b.start) return a.start - b.start;
        if (priorityMap[b.type] !== priorityMap[a.type]) return priorityMap[b.type] - priorityMap[a.type];
        return (b.end - b.start) - (a.end - a.start);
    });

    // Resolve non-overlapping spans
    const cleanSpans = [];
    let cursor = 0;
    matches.forEach(span => {
        if (span.start >= cursor) {
            cleanSpans.push(span);
            cursor = span.end;
        }
    });

    let kwHits = 0;
    let htmlOut = '';
    let pos = 0;
    cleanSpans.forEach(span => {
        if (span.start > pos) {
            htmlOut += escapeHtml(resumeText.slice(pos, span.start));
        }
        const chunk = escapeHtml(resumeText.slice(span.start, span.end));
        if (span.type === 'kw') kwHits++;
        else if (span.type === 'verb') verbHits++;
        else if (span.type === 'metric') metricHits++;

        htmlOut += `<mark class="xray-mark xray-${span.type}" title="${span.label}">${chunk}</mark>`;
        pos = span.end;
    });
    if (pos < resumeText.length) {
        htmlOut += escapeHtml(resumeText.slice(pos));
    }

    if (kwCountEl) kwCountEl.textContent = kwHits;
    if (verbCountEl) verbCountEl.textContent = verbHits;
    if (metricCountEl) metricCountEl.textContent = metricHits;

    box.innerHTML = htmlOut;
}

// ==========================================================================
// 9D. FEATURE #3: INTERACTIVE WHAT-IF SCORE SIMULATOR & STAR BULLET BUILDER
// ==========================================================================

const STAR_BULLET_TEMPLATES = {
    'docker': 'Containerized backend microservices using Docker and multi-stage builds, reducing environment setup time by 45% across dev and staging.',
    'kubernetes': 'Orchestrated containerized workloads on Kubernetes with automated rolling updates and health probes, sustaining 99.9% service uptime.',
    'aws': 'Deployed and scaled production applications on AWS (EC2, S3, Lambda, RDS), optimizing cloud infrastructure costs by 22%.',
    'azure': 'Built and deployed cloud-native services on Microsoft Azure with automated CI/CD pipelines, accelerating release cycles by 35%.',
    'gcp': 'Architected scalable cloud workloads on Google Cloud Platform (GCP), improving API response latency by 30%.',
    'react': 'Engineered reusable, responsive UI components in React and TypeScript, improving page load speed and user engagement by 28%.',
    'typescript': 'Migrated core frontend modules to strict TypeScript, reducing runtime type defects in production by 40%.',
    'spring boot': 'Developed high-throughput RESTful microservices using Java and Spring Boot, serving 50,000+ daily requests with sub-120ms latency.',
    'java': 'Designed object-oriented backend services in Core Java with clean design patterns and JUnit test coverage exceeding 85%.',
    'python': 'Automated data processing workflows and REST APIs using Python, cutting manual operational effort by 12 hours per week.',
    'sql': 'Optimized complex SQL queries, joins, and indexing strategies, reducing database report generation latency by 50%.',
    'postgresql': 'Modeled relational schemas and tuned PostgreSQL queries with connection pooling, supporting 3x peak concurrent traffic.',
    'ci/cd': 'Automated build, lint, test, and deployment stages via CI/CD pipelines, cutting production release time by 60%.',
    'terraform': 'Provisioned reproducible cloud infrastructure using Terraform modules (IaC), eliminating manual configuration drift.',
    'selenium': 'Built automated cross-browser regression test suites with Selenium WebDriver, reducing manual QA cycle time by 55%.',
    'cypress': 'Implemented end-to-end automated testing in Cypress integrated with CI, catching 95% of UI regressions pre-release.',
    'power bi': 'Created interactive executive dashboards in Power BI backed by cleaned SQL datasets, accelerating weekly KPI reporting by 40%.',
    'graphql': 'Designed typed GraphQL schemas and resolvers to consolidate REST endpoints, reducing frontend over-fetching by 35%.',
    '.net': 'Engineered modular enterprise backend services on .NET with clean dependency injection, improving API throughput by 32%.',
    '.net core': 'Built cross-platform RESTful microservices using .NET Core and Entity Framework, cutting average endpoint response latency by 38%.',
    'asp.net': 'Developed secure ASP.NET Web API endpoints with JWT authentication and DTO validation, serving 30,000+ daily requests.',
    'c#': 'Implemented object-oriented business services and asynchronous LINQ data pipelines in C#, increasing unit test coverage to 88%.',
    't-sql': 'Wrote and tuned complex T-SQL stored procedures, CTEs, and composite indexes in SQL Server, cutting query execution time by 52%.',
    'oop': 'Applied OOP principles (SOLID, Factory, Strategy patterns) to refactor legacy modules, reducing feature defect rates by 30%.',
    'object-oriented programming': 'Architected extensible domain models using object-oriented programming and SOLID design principles across core services.',
    'restful api': 'Designed versioned RESTful APIs with OpenAPI documentation, pagination, and rate limiting, reducing integration bugs by 35%.',
    'rest api': 'Built scalable REST API integrations with structured error handling and automated Postman/Swagger contract checks.',
    'microservices': 'Decomposed monolithic endpoints into event-driven microservices with circuit breakers, sustaining 99.95% availability.',
    'system design': 'Applied distributed system design principles (caching, read replicas, async queues) to scale peak traffic 4x without downtime.',
    'next.js': 'Built SEO-friendly SSR and static web pages using Next.js, improving Lighthouse performance score from 68 to 95.',
    'node.js': 'Engineered non-blocking backend APIs with Node.js and async worker queues, handling 5,000+ concurrent connections cleanly.',
    'express': 'Structured modular Express middleware for schema validation, JWT auth, and centralized logging across 25+ API routes.',
    'mongodb': 'Modeled flexible MongoDB document schemas and aggregation pipelines with compound indexes, speeding up analytics reads by 45%.',
    'angular': 'Developed enterprise single-page modules in Angular with RxJS Observables and OnPush change detection, cutting UI lag by 35%.',
    'django': 'Built database-backed web APIs using Django REST Framework with select_related query tuning, eliminating N+1 bottlenecks.',
    'fastapi': 'Created high-concurrency async Python APIs in FastAPI with Pydantic schema validation and automated OpenAPI docs.',
    'kafka': 'Implemented fault-tolerant event streaming consumers in Apache Kafka for real-time order updates across decoupled services.',
    'linux': 'Managed Linux production servers, systemd services, and shell automation scripts, cutting deployment troubleshooting time by 40%.',
    'css': 'Crafted responsive, accessible UI layouts using modern CSS Flexbox, Grid, and custom properties across mobile and desktop.',
    'css3': 'Styled modular responsive components with CSS3 Grid, transitions, and fluid media queries with zero layout shifts.',
    'sass': 'Organized scalable UI design tokens and reusable mixins in Sass/SCSS partials, reducing duplicate stylesheet rules by 45%.',
    'tailwind css': 'Built consistent responsive interfaces rapidly using Tailwind CSS utility tokens, shrinking production CSS bundle size by 50%.',
    'jest': 'Wrote isolated Jest unit and mock test suites covering critical business logic, achieving 85%+ automated code coverage.',
    'junit': 'Built automated JUnit 5 and Mockito regression suites integrated into CI, catching 90% of backend regressions pre-merge.',
    'unit testing': 'Established strict unit testing gates across core modules, cutting post-release hotfix incidents by 40%.'
};

function generateStarBullet(skill) {
    const key = skill.toLowerCase();
    if (STAR_BULLET_TEMPLATES[key]) return STAR_BULLET_TEMPLATES[key];
    return `Engineered and delivered production features utilizing ${skill}, collaborating across Agile teams to improve system reliability and performance by 25%.`;
}

function initSimulator(resumeText, data) {
    const inputEl = document.getElementById('simulatorResumeInput');
    const baselineEl = document.getElementById('simBaselineScore');
    const currentEl = document.getElementById('simCurrentScore');
    const deltaEl = document.getElementById('simDeltaBadge');
    const matchedLiveEl = document.getElementById('simMatchedLive');
    const chipsEl = document.getElementById('simulatorMissingChips');
    const skillLabelEl = document.getElementById('simSelectedSkillLabel');
    const bulletTextEl = document.getElementById('simGeneratedBulletText');
    const copyBtn = document.getElementById('btnCopyStarBullet');
    const insertBtn = document.getElementById('btnInsertStarBullet');

    if (!inputEl || !chipsEl) return;

    inputEl.value = resumeText;
    if (baselineEl) baselineEl.textContent = `${data.score}%`;
    if (currentEl) currentEl.textContent = `${data.score}%`;
    if (deltaEl) {
        deltaEl.textContent = '+0%';
        deltaEl.className = 'sim-delta-badge neutral';
    }
    if (matchedLiveEl) matchedLiveEl.textContent = `${data.matchedCount} / ${data.totalKeywords} keywords matched`;

    STATE.selectedSimulatorBullet = '';
    if (skillLabelEl) skillLabelEl.textContent = 'Select a missing skill above';
    if (bulletTextEl) bulletTextEl.textContent = 'Click any missing skill chip to auto-generate an ATS-friendly STAR bullet point with quantifiable impact.';
    if (copyBtn) copyBtn.disabled = true;
    if (insertBtn) insertBtn.disabled = true;

    const missing = data.allMissing || [];
    if (missing.length === 0) {
        chipsEl.innerHTML = `<span class="sim-empty-note">All detected job keywords are already matched in your resume! You can still edit text on the right to test improvements.</span>`;
        return;
    }

    chipsEl.innerHTML = missing.slice(0, 16).map(item => {
        const safeName = escapeHtml(item.name);
        return `<button type="button" class="sim-skill-chip" data-skill="${safeName}" onclick="selectMissingSkillForBullet(this)">+ ${safeName}</button>`;
    }).join('');
}

function selectMissingSkillForBullet(btnEl) {
    const skill = btnEl.getAttribute('data-skill');
    if (!skill) return;

    document.querySelectorAll('.sim-skill-chip').forEach(el => el.classList.remove('active'));
    btnEl.classList.add('active');

    const bullet = generateStarBullet(skill);
    STATE.selectedSimulatorBullet = bullet;

    const skillLabelEl = document.getElementById('simSelectedSkillLabel');
    const bulletTextEl = document.getElementById('simGeneratedBulletText');
    const copyBtn = document.getElementById('btnCopyStarBullet');
    const insertBtn = document.getElementById('btnInsertStarBullet');

    if (skillLabelEl) skillLabelEl.textContent = `STAR Bullet for "${skill}"`;
    if (bulletTextEl) bulletTextEl.textContent = `• ${bullet}`;
    if (copyBtn) copyBtn.disabled = false;
    if (insertBtn) insertBtn.disabled = false;
}

function copyGeneratedBullet() {
    if (!STATE.selectedSimulatorBullet) return;
    navigator.clipboard.writeText(`- ${STATE.selectedSimulatorBullet}`).then(() => {
        showToast('STAR bullet copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Clipboard access denied.', 'error');
    });
}

function insertBulletIntoSimulator() {
    const inputEl = document.getElementById('simulatorResumeInput');
    if (!inputEl || !STATE.selectedSimulatorBullet) return;

    const currentText = inputEl.value.trimEnd();
    inputEl.value = `${currentText}\n- ${STATE.selectedSimulatorBullet}`;
    runSimulatorUpdate();
    showToast('Bullet inserted! Live ATS score updated.', 'success');
}

function runSimulatorUpdate() {
    const inputEl = document.getElementById('simulatorResumeInput');
    if (!inputEl || !STATE.lastAnalysis || !STATE.lastJobText) return;

    const simText = inputEl.value.trim();
    const currentEl = document.getElementById('simCurrentScore');
    const deltaEl = document.getElementById('simDeltaBadge');
    const matchedLiveEl = document.getElementById('simMatchedLive');

    const simEval = evaluateResumeAgainstJob(simText, STATE.lastJobText);
    const baseline = STATE.lastAnalysis.score;
    const diff = simEval.score - baseline;

    if (currentEl) currentEl.textContent = `${simEval.score}%`;
    if (matchedLiveEl) matchedLiveEl.textContent = `${simEval.allMatched.length} / ${simEval.totalKeywords} keywords matched`;

    if (deltaEl) {
        if (diff > 0) {
            deltaEl.textContent = `+${diff}%`;
            deltaEl.className = 'sim-delta-badge positive';
        } else if (diff < 0) {
            deltaEl.textContent = `${diff}%`;
            deltaEl.className = 'sim-delta-badge negative';
        } else {
            deltaEl.textContent = '+0%';
            deltaEl.className = 'sim-delta-badge neutral';
        }
    }
}

function resetSimulator() {
    if (!STATE.lastAnalysis || !STATE.lastResumeText) return;
    initSimulator(STATE.lastResumeText, STATE.lastAnalysis);
    showToast('Simulator reset to original resume.', 'info');
}

// ==========================================================================
// 9E. FEATURE #1: BEST-FIT COMPANY MATCHER (MULTI-COMPANY LEADERBOARD)
// ==========================================================================

function compareAllCompanies(scrollToSection = true) {
    const resume = getActiveResumeText();
    if (!resume) {
        showToast('Please upload or paste your resume first to compare against companies.', 'error');
        const workspace = document.getElementById('workspace');
        if (workspace) workspace.scrollIntoView({ behavior: 'smooth' });
        return;
    }

    const section = document.getElementById('companyMatchSection');
    const container = document.getElementById('companyLeaderboardContainer');
    const subtitle = document.getElementById('companyMatchSubtitle');
    if (!section || !container) return;

    const quality = evaluateResumeQuality(resume);
    const ranked = COMPANY_SAMPLE_KEYS.map(key => {
        const job = SAMPLE_JOBS[key];
        const res = evaluateResumeAgainstJob(resume, job.text, quality);
        const [companyName, rolePart] = job.title.split(' — ');
        return {
            key,
            companyName: companyName || job.title,
            roleTitle: rolePart || job.title,
            score: res.score,
            matchedCount: res.allMatched.length,
            totalKeywords: res.totalKeywords,
            topMatched: res.allMatched.slice(0, 4).map(i => i.name),
            topMissing: res.allMissing.slice(0, 3).map(i => i.name)
        };
    }).sort((a, b) => b.score - a.score);

    const best = ranked[0];
    if (subtitle && best) {
        subtitle.textContent = `Top match right now: ${best.companyName} (${best.score}% ATS Match) across ${ranked.length} IT & Tech companies.`;
    }

    renderCompanyBarChart(ranked);

    container.innerHTML = ranked.map((item, idx) => {
        const rank = idx + 1;
        const barColor = item.score >= 75 ? 'var(--success)' : item.score >= 55 ? 'var(--primary)' : 'var(--warning)';
        const rankBadgeClass = rank === 1 ? 'rank-gold' : rank <= 3 ? 'rank-top' : '';
        const matchedChips = item.topMatched.map(s => `<span class="company-mini-chip match">✓ ${escapeHtml(s)}</span>`).join('');
        const missingChips = item.topMissing.map(s => `<span class="company-mini-chip miss">+ ${escapeHtml(s)}</span>`).join('');

        return `<div class="company-rank-card tilt-3d ${rank === 1 ? 'best-match-card' : ''}">
            <div class="company-rank-top">
                <div class="company-identity">
                    <span class="company-rank-badge ${rankBadgeClass}">#${rank}</span>
                    <div>
                        <h4 class="company-name">${escapeHtml(item.companyName)}</h4>
                        <span class="company-role">${escapeHtml(item.roleTitle)}</span>
                    </div>
                </div>
                <div class="company-score-badge" style="color:${barColor}; border-color:${barColor};">${item.score}%</div>
            </div>

            <div class="company-progress-track">
                <div class="company-progress-fill" style="width:${item.score}%; background:${barColor};"></div>
            </div>

            <div class="company-meta-line">
                <span>${item.matchedCount} / ${item.totalKeywords} JD keywords matched</span>
            </div>

            <div class="company-chips-row">
                ${matchedChips}${missingChips}
            </div>

            <button type="button" class="btn btn-outline-xs company-inspect-btn no-print" onclick="loadCompanyAndAnalyze('${item.key}')">
                Load &amp; Full Report &rarr;
            </button>
        </div>`;
    }).join('');

    section.style.display = 'block';
    init3DTiltCards();
    if (scrollToSection) {
        section.scrollIntoView({ behavior: 'smooth' });
        showToast(`Ranked against ${ranked.length} IT & Tech companies! Best fit: ${best.companyName} (${best.score}%)`, 'success');
    }
}

function renderCompanyBarChart(ranked) {
    const chartEl = document.getElementById('companyBarChartContainer');
    if (!chartEl || !ranked) return;

    chartEl.innerHTML = ranked.map((item, idx) => {
        const barColor = item.score >= 75
            ? 'linear-gradient(90deg, #10b981, #34d399)'
            : item.score >= 55
                ? 'linear-gradient(90deg, #6366f1, #818cf8)'
                : 'linear-gradient(90deg, #f59e0b, #fbbf24)';
        return `<button type="button" class="company-bar-row" onclick="loadCompanyAndAnalyze('${item.key}')" title="Click to inspect full report for ${escapeHtml(item.companyName)}">
            <span class="company-bar-name">#${idx + 1} ${escapeHtml(item.companyName)}</span>
            <div class="company-bar-track">
                <div class="company-bar-fill" style="width:${item.score}%; background:${barColor};"></div>
            </div>
            <span class="company-bar-val">${item.score}%</span>
        </button>`;
    }).join('');
}

function loadCompanyAndAnalyze(companyKey) {
    if (!SAMPLE_JOBS[companyKey]) return;
    const selectEl = document.getElementById('sampleJobSelect');
    if (selectEl) selectEl.value = companyKey;
    loadSelectedSampleJob(companyKey);
    analyzeResume();
}

// ==========================================================================
// 9F. FEATURE #5: GAP-BASED MOCK INTERVIEW & CROSS-QUESTION GENERATOR
// ==========================================================================

const SKILL_INTERVIEW_KB = {
    'css': {
        q: 'In CSS, how do Flexbox and CSS Grid differ in layout control, and how do specificity rules resolve conflicting styles in large components?',
        why: 'Frontend interviewers check if you truly understand layout engine fundamentals rather than relying blindly on UI libraries.',
        tip: 'Compare 1D axis alignment (Flexbox) vs 2D row-column tracks (Grid), then explain specificity weight (inline > ID > class/pseudo-class > element) and BEM/CSS Modules to prevent leaks.'
    },
    'css3': {
        q: 'How do CSS3 media queries, clamp(), and custom properties (CSS variables) help build responsive designs without heavy JavaScript?',
        why: 'Tests modern styling fluency and ability to keep UI fluid across mobile and desktop viewports.',
        tip: 'Explain fluid typography with clamp(), reusable theme tokens via :root variables, and mobile-first min-width breakpoints.'
    },
    'sass': {
        q: 'What maintainability advantages do Sass/SCSS features like mixins, partials, and nesting give over plain CSS, and what nesting anti-patterns should you avoid?',
        why: 'Checks whether you understand preprocessor architecture and compiled CSS bundle bloat risks.',
        tip: 'Highlight reusable mixins/variables and modular _partials, while warning against deep >3-level nesting that inflates specificity and bundle size.'
    },
    'scss': {
        q: 'How do you structure SCSS partials, variables, and mixins in a component-driven frontend without causing global style collisions?',
        why: 'Evaluates scalable stylesheet organization in production frontend apps.',
        tip: 'Describe the 7-1 pattern or co-located component stylesheets, @use/@forward over @import, and shallow selector nesting.'
    },
    'tailwind css': {
        q: 'Why do teams adopt utility-first frameworks like Tailwind CSS, and how do you keep JSX readable while enforcing consistent design tokens?',
        why: 'Verifies practical CSS architecture judgment—knowing both benefits and trade-offs of utility classes.',
        tip: 'Mention zero-runtime Purge/JIT bundle optimization, custom theme tokens in tailwind.config, and extracting repeated patterns into reusable UI components.'
    },
    'html': {
        q: 'Why does semantic HTML (<main>, <nav>, <article>, <button>) matter for both accessibility (screen readers) and SEO compared to generic <div> tags?',
        why: 'Checks core web standards knowledge and accessibility awareness expected in frontend roles.',
        tip: 'Explain native keyboard navigation/focus on <button> vs <div>, ARIA landmarks for assistive tech, and search engine document hierarchy.'
    },
    'html5': {
        q: 'How do HTML5 semantic elements, native form validation attributes, and localStorage/sessionStorage differ in real application usage?',
        why: 'Tests foundational browser APIs and accessibility best practices.',
        tip: 'Contrast persistent localStorage vs tab-scoped sessionStorage, and explain why client-side HTML5 validation must still pair with backend checks.'
    },
    'javascript': {
        q: 'Explain the JavaScript Event Loop: in what order do the Call Stack, Microtask Queue (Promises), and Macrotask Queue (setTimeout) execute?',
        why: 'The #1 screening question to test async JS mastery and debugging of race conditions.',
        tip: 'Trace a concrete snippet: synchronous stack finishes first -> all Microtasks (.then/queueMicrotask) drain -> next Macrotask (setTimeout) runs.'
    },
    'typescript': {
        q: 'How would you migrate an existing JavaScript codebase to strict TypeScript without halting feature delivery?',
        why: 'Tests pragmatic engineering judgment around type safety and incremental refactoring.',
        tip: 'Discuss incremental adoption via allowJs, typing API boundaries/DTOs first, enabling strictNullChecks gradually, and catching bugs at compile time.'
    },
    'react': {
        q: 'When should you lift state up vs use Context API vs use a state manager in React, and how do unnecessary re-renders happen?',
        why: 'Probes component architecture and real-world React performance debugging.',
        tip: 'Explain prop-drilling limits, Context re-rendering all consumers on value reference change, and targeted optimization with memo/useCallback only after profiling.'
    },
    'react.js': {
        q: 'How does React reconciliation (Virtual DOM diffing) use the "key" prop, and why do array index keys break dynamic lists?',
        why: 'Checks deep understanding of React rendering internals beyond basic syntax.',
        tip: 'Explain stable unique IDs preserving component state across insertions/reorders, whereas index keys cause mismatched state in controlled inputs.'
    },
    'next.js': {
        q: 'How do SSR (Server-Side Rendering), SSG (Static Site Generation), and CSR differ in Next.js, and when would you pick each?',
        why: 'Evaluates full-stack web performance, SEO, and caching trade-offs.',
        tip: 'Use SSG for marketing/docs, SSR for personalized/real-time SEO pages, and CSR for authenticated dashboards—balancing TTFB vs data freshness.'
    },
    'redux': {
        q: 'Walk through the unidirectional Redux data flow (Action -> Reducer -> Store -> UI) and why reducers must stay pure functions.',
        why: 'Checks state predictability and debugging discipline in medium-to-large SPAs.',
        tip: 'Explain immutable updates enabling time-travel debugging and predictable change detection, plus Redux Toolkit reducing boilerplate with Immer.'
    },
    'angular': {
        q: 'How do RxJS Observables, ChangeDetectionStrategy.OnPush, and Dependency Injection work together in scalable Angular apps?',
        why: 'Tests enterprise frontend architecture concepts specific to Angular.',
        tip: 'Compare cold vs hot streams, async pipe auto-unsubscription, and OnPush reducing dirty-checking cycles to input/observable emissions.'
    },
    'vue': {
        q: 'How does Vue reactivity track dependencies, and when do you choose computed properties over watchers?',
        why: 'Verifies clean reactive state thinking and avoidance of redundant side effects.',
        tip: 'Computed properties cache derived synchronous values; watchers handle async side effects or API calls triggered by state changes.'
    },
    'node.js': {
        q: 'Since Node.js is single-threaded for JS execution, how does it handle thousands of concurrent I/O requests—and what happens if you run heavy CPU loops?',
        why: 'Essential backend question to confirm you won\'t accidentally block the event loop in production.',
        tip: 'Explain libuv non-blocking I/O & thread pool offloading, and note that CPU-heavy tasks block all users unless moved to Worker Threads or queues.'
    },
    'nodejs': {
        q: 'How do Express/Node.js middleware chains handle errors cleanly, and why should unhandled Promise rejections never be ignored?',
        why: 'Checks production reliability and structured backend error handling.',
        tip: 'Walk through central error-handling middleware (err, req, res, next), async wrapper helpers, and graceful server shutdown on fatal errors.'
    },
    'express': {
        q: 'How do you structure Express.js routes, validation middleware, rate limiting, and centralized error handling for a REST API?',
        why: 'Tests clean layered backend architecture (routes -> controllers -> services) vs messy monolithic files.',
        tip: 'Describe separating route definitions, schema validation (Zod/Joi), business services, and a unified HTTP error mapper.'
    },
    'express.js': {
        q: 'What order do Express.js middleware functions execute in, and how do you protect endpoints with JWT authentication and CORS?',
        why: 'Probes request-lifecycle clarity and basic API security hygiene.',
        tip: 'Trace request flow top-to-bottom, explain explicit CORS origin allowlists, and verifying JWT signature/expiry before attaching req.user.'
    },
    'python': {
        q: 'What is the Python GIL (Global Interpreter Lock), and when should you use asyncio vs threading vs multiprocessing?',
        why: 'Classic Python technical filter separating script writers from production engineers.',
        tip: 'Explain GIL limiting parallel Python bytecode in threads: use asyncio/threading for I/O-bound APIs, and multiprocessing for CPU-bound workloads.'
    },
    'django': {
        q: 'How do Django ORM select_related and prefetch_related prevent N+1 query bottlenecks in API views?',
        why: 'ORM misuse is the top cause of slow Django backends—interviewers test query awareness.',
        tip: 'select_related uses SQL JOINs for ForeignKey/OneToOne; prefetch_related runs a second optimized IN query for ManyToMany/reverse relations.'
    },
    'flask': {
        q: 'Since Flask is a micro-framework, how do you organize Blueprints, database migrations, and configuration across dev/prod environments?',
        why: 'Checks if you can scale a lightweight Python service cleanly without spaghetti code.',
        tip: 'Mention application factory pattern (create_app), Blueprints per domain, Flask-Migrate/Alembic, and environment-based config classes.'
    },
    'fastapi': {
        q: 'Why is FastAPI faster for async Python APIs, and how do Pydantic models + Dependency Injection simplify validation?',
        why: 'Tests modern Python API design and type-driven contract validation.',
        tip: 'Highlight ASGI/Starlette async concurrency, automatic OpenAPI docs, Pydantic runtime schema validation, and Depends() for auth/DB sessions.'
    },
    'java': {
        q: 'How do HashMap internals (hashCode, equals, bucket collisions) work in Java, and why must both methods be overridden together?',
        why: 'Core Java interview staple verifying data structure fundamentals and bug-free object keys.',
        tip: 'Explain bucket indexing, linked-list/red-black tree collision handling (Java 8+), and breaking lookup contracts if equals/hashCode diverge.'
    },
    'spring boot': {
        q: 'How do Spring Boot Dependency Injection, @Transactional boundaries, and global @ControllerAdvice exception handling work together?',
        why: 'Standard Java backend check to ensure clean service layers and safe database rollbacks.',
        tip: 'Explain IoC container lifecycle, proxy-based @Transactional committing/rolling back on unchecked exceptions, and uniform ErrorResponse DTOs.'
    },
    'hibernate': {
        q: 'What is the difference between Hibernate Lazy and Eager fetching, and how do you avoid LazyInitializationException in REST controllers?',
        why: 'Tests real ORM debugging skills in enterprise Java applications.',
        tip: 'Prefer Lazy fetching by default, fetch required associations inside the service transaction via JOIN FETCH or DTO projections.'
    },
    'sql': {
        q: 'Explain INNER JOIN vs LEFT JOIN, and how database indexes speed up SELECT queries while slowing down heavy INSERT/UPDATE workloads.',
        why: 'SQL fluency is screened in almost every SDE, backend, and data interview.',
        tip: 'Trace unmatched-row preservation in LEFT JOIN, B-Tree index lookup O(log n), and index write-amplification cost on mutations.'
    },
    'postgresql': {
        q: 'How do you diagnose a slow PostgreSQL query using EXPLAIN ANALYZE, and when would you pick JSONB vs normalized relational tables?',
        why: 'Checks hands-on database tuning beyond writing basic CRUD queries.',
        tip: 'Look for Seq Scan vs Index Scan, actual vs estimated rows, missing composite indexes, and use normalized tables for strict relations vs JSONB for flexible metadata.'
    },
    'mysql': {
        q: 'How do InnoDB row-level locks and ACID transaction isolation levels prevent race conditions during concurrent inventory or payment updates?',
        why: 'Probes concurrency and data integrity skills in transactional backends.',
        tip: 'Mention Atomicity/Consistency/Isolation/Durability, SELECT ... FOR UPDATE locking, and preventing dirty/phantom reads.'
    },
    'mongodb': {
        q: 'In MongoDB schema design, when should you embed subdocuments vs reference separate collections—and what are the scaling limits of embedding?',
        why: 'NoSQL interviews test whether you model for access patterns instead of forcing relational habits.',
        tip: 'Embed bounded 1-to-few data read together; reference unbounded 1-to-many data to avoid hitting the 16MB document size limit and update contention.'
    },
    'redis': {
        q: 'Where would you introduce Redis in a backend architecture, and how do you avoid stale cache data when the primary database updates?',
        why: 'Tests caching strategy maturity and distributed consistency awareness.',
        tip: 'Cover Cache-Aside pattern, TTL expiration, explicit cache invalidation on writes, and rate-limiting/session storage use cases.'
    },
    'docker': {
        q: 'You have not listed Docker on your resume, yet this role uses containers heavily. How does a Docker container differ from a Virtual Machine, and how would you write a multi-stage Dockerfile?',
        why: 'DevOps/backend teams want assurance you understand lightweight deployment environments.',
        tip: 'Compare OS-level kernel sharing vs hypervisor overhead, then explain keeping final image size small via multi-stage builds (builder -> alpine/distroless runtime).'
    },
    'kubernetes': {
        q: 'The job requires Kubernetes, which is missing from your profile. Explain how a Deployment, Pod, and Service work together to handle zero-downtime rolling updates.',
        why: 'Cloud teams screen for container orchestration literacy even at junior/mid levels.',
        tip: 'Walk through ReplicaSets managing Pods, readinessProbes preventing traffic to unready pods, and Service label selectors.'
    },
    'aws': {
        q: 'AWS is listed in the JD but absent from your resume. If asked to deploy a scalable web app on AWS tomorrow, which compute, storage, and database services would you pick and why?',
        why: 'Tests practical cloud architecture judgment rather than memorized service acronyms.',
        tip: 'Give a clean stack: CloudFront/S3 for static frontend, EC2/ECS or Lambda for API, RDS (PostgreSQL) for relational data, and IAM least-privilege roles.'
    },
    'azure': {
        q: 'How would you map a standard 3-tier web application (frontend, API, database, secrets) onto Microsoft Azure services securely?',
        why: 'Checks enterprise cloud readiness for Azure-based engineering teams.',
        tip: 'Pair Azure App Service/AKS for compute, Azure SQL/Cosmos DB for data, Azure Key Vault for secrets, and Managed Identities instead of hardcoded keys.'
    },
    'gcp': {
        q: 'Compare Google Cloud Run vs GKE (Google Kubernetes Engine) — when does serverless containers beat managing a full cluster?',
        why: 'Evaluates cost-conscious cloud selection on Google Cloud Platform.',
        tip: 'Use Cloud Run for stateless HTTP services with scale-to-zero simplicity; pick GKE when you need fine-grained networking, sidecars, or stateful workloads.'
    },
    'ci/cd': {
        q: 'This team relies on CI/CD pipelines. How would you structure a GitHub Actions pipeline to lint, test, build, and safely deploy code on every pull request?',
        why: 'Engineering teams want developers who ship safely via automated gates, not manual FTP/SSH.',
        tip: 'Mention automated triggers on PR/main, dependency caching, blocking merge on failing unit/integration tests, and environment secrets.'
    },
    'terraform': {
        q: 'Why is Infrastructure as Code (Terraform) safer than clicking in the cloud console, and what role does the Terraform state file play?',
        why: 'Tests reproducibility and team-safety concepts in cloud infrastructure.',
        tip: 'Explain declarative drift prevention, peer-reviewed plan/apply diffs, and storing remote state with locking (e.g. S3 + DynamoDB) to stop concurrent conflicts.'
    },
    'linux': {
        q: 'A production service is suddenly unreachable on Linux. Which commands would you run in the first 2 minutes to check CPU/memory, open ports, and service logs?',
        why: 'Hands-on troubleshooting test for backend, DevOps, and support engineering roles.',
        tip: 'Walk through top/htop or free -m, ss -tulpn / netstat for listening ports, df -h for disk-full crashes, and journalctl / tail -f logs.'
    },
    'git': {
        q: 'When would you use git rebase vs git merge, and how do you safely recover if a buggy commit was already pushed to a shared main branch?',
        why: 'Checks team collaboration hygiene and ability to avoid destructive history rewrites.',
        tip: 'Rebase local feature branches for clean history; merge or revert (git revert) on shared branches so teammates\' histories never break.'
    },
    'graphql': {
        q: 'GraphQL is a requirement here, though your resume focuses on REST. What problem does GraphQL solve over REST, and what is the N+1 query risk?',
        why: 'Probes API design trade-offs beyond REST defaults.',
        tip: 'Explain single typed schema queries preventing over/under-fetching, and mention DataLoader batching to prevent N+1 database hits.'
    },
    'rest api': {
        q: 'What makes an API truly RESTful (idempotency of PUT/DELETE vs POST, proper HTTP status codes), and how do you version breaking API changes?',
        why: 'Tests clean API contract discipline across frontend/backend boundaries.',
        tip: 'Contrast 200/201/204/400/401/403/404/409/500 semantics, idempotent retries, and URI/header versioning (/api/v1 vs /api/v2).'
    },
    'restful api': {
        q: 'How do you handle pagination (offset vs cursor), rate limiting, and consistent error payloads in a public-facing RESTful API?',
        why: 'Evaluates scalability and developer-experience thinking in backend APIs.',
        tip: 'Cursor pagination avoids slow large-OFFSET scans on live feeds; pair 429 Too Many Requests with Retry-After headers.'
    },
    'microservices': {
        q: 'When does splitting a monolith into microservices hurt more than it helps, and how do microservices handle failures without cascading crashes?',
        why: 'Senior/mid-level filter to see if you understand distributed systems overhead.',
        tip: 'Mention network latency, distributed tracing, and eventual consistency overhead—and resilience via timeouts, retries with jitter, and Circuit Breakers.'
    },
    'grpc': {
        q: 'Why do internal microservices often pick gRPC + Protocol Buffers over JSON over REST, and where is REST still better?',
        why: 'Tests awareness of binary RPC vs browser-friendly HTTP APIs.',
        tip: 'gRPC offers strict .proto contracts, HTTP/2 multiplexing, and smaller binary payloads; REST remains simpler for public web clients and debugging.'
    },
    'jest': {
        q: 'In Jest unit testing, how do you mock external API calls or timers so tests remain fast, deterministic, and isolated?',
        why: 'Checks whether you write reliable tests vs flaky tests hitting live networks.',
        tip: 'Explain jest.spyOn / jest.mock for dependency isolation, fake timers for debounce/timeout logic, and testing behavior over implementation details.'
    },
    'cypress': {
        q: 'Why do end-to-end Cypress tests become flaky in CI, and how do automatic waiting and network stubbing (cy.intercept) fix flakiness?',
        why: 'QA and frontend teams screen for stable E2E automation habits.',
        tip: 'Avoid hardcoded cy.wait(3000); instead assert on DOM state and intercept/alias API requests before continuing.'
    },
    'selenium': {
        q: 'Compare Implicit Wait, Explicit Wait (WebDriverWait), and Thread.sleep in Selenium—why does Thread.sleep ruin test suites?',
        why: 'Core QA automation question testing reliable browser synchronization.',
        tip: 'Explicit waits poll conditions dynamically and fail fast; Thread.sleep wastes execution time and still flakes under slow CI loads.'
    },
    'junit': {
        q: 'How do JUnit 5 lifecycle annotations (@BeforeEach, @ParameterizedTest) and Mockito mocks help keep business logic tests fast?',
        why: 'Tests Java quality engineering practices and separation of concerns.',
        tip: 'Use @ParameterizedTest for boundary cases, mock repositories/HTTP clients with Mockito, and keep unit tests independent of DB startup.'
    },
    'kafka': {
        q: 'How do Kafka topics, partitions, and consumer groups enable parallel event processing while preserving message order per key?',
        why: 'Evaluates event-driven architecture understanding in high-throughput systems.',
        tip: 'Ordering is guaranteed within a single partition using a consistent partition key (e.g. userId); each consumer group scales up to partition count.'
    },
    'system design': {
        q: 'How would you design a rate limiter or URL shortener to handle 10,000 requests per second reliably?',
        why: 'Assesses end-to-end scalability thinking—bottlenecks, caching, and data partitioning.',
        tip: 'Start with functional/non-functional requirements, API design, DB schema/sharding, Redis caching layer, and single-point-of-failure trade-offs.'
    },
    'data structures': {
        q: 'When would you choose a Hash Table vs a Balanced BST vs a Heap/Priority Queue, and what are their time complexities?',
        why: 'Core DSA check used in almost every technical coding round.',
        tip: 'Hash Table for O(1) average lookup; BST for O(log n) sorted range queries; Heap for O(log n) insert + O(1) top-K min/max access.'
    },
    'algorithms': {
        q: 'Walk through how you identify whether an optimization problem fits Two Pointers, Sliding Window, BFS/DFS, or Dynamic Programming.',
        why: 'Interviewers want structured pattern recognition, not memorized LeetCode code.',
        tip: 'Contiguous subarray constraints -> Sliding Window; shortest unweighted path -> BFS; overlapping optimal subproblems -> DP.'
    },
    'machine learning': {
        q: 'How do you detect Overfitting vs Underfitting, and why does accuracy alone fail on imbalanced classification datasets?',
        why: 'Fundamental ML screening check to prevent misleading model evaluation.',
        tip: 'Compare train vs validation gap, then use Precision, Recall, F1-score, and ROC-AUC when positive classes are rare (e.g. fraud/churn).'
    },
    'deep learning': {
        q: 'Why do vanishing/exploding gradients happen in deep neural networks, and how do ReLU, BatchNorm, and residual skip connections fix them?',
        why: 'Checks core neural network training mechanics beyond calling library .fit().',
        tip: 'Explain chain-rule multiplication shrinking/growing gradients across layers, and how residual connections provide direct gradient highways.'
    },
    'nlp': {
        q: 'Compare TF-IDF keyword vectors vs dense Transformer embeddings (BERT) — when is simple TF-IDF actually the smarter choice?',
        why: 'Tests practical NLP engineering judgment on latency, cost, and explainability.',
        tip: 'TF-IDF is fast, deterministic, and explainable for exact keyword search; embeddings capture semantic synonyms when compute budget allows.'
    },
    'power bi': {
        q: 'In Power BI, how do Calculated Columns differ from DAX Measures in evaluation context and memory impact?',
        why: 'Standard BI/analytics screening question testing DAX performance habits.',
        tip: 'Calculated columns compute row-by-row at refresh and consume RAM; Measures compute dynamically on filter context and scale better.'
    },
    'tableau': {
        q: 'When should you use a Live Connection vs an Extract in Tableau, and how do Context Filters affect Level of Detail (LOD) expressions?',
        why: 'Verifies dashboard performance tuning skills on large datasets.',
        tip: 'Extracts speed up complex aggregations via Hyper engine; Context Filters execute before FIXED LODs in Tableau\'s order of operations.'
    },
    'agile': {
        q: 'In an Agile Scrum sprint, what do you do if a story turns out 3x larger mid-sprint and threatens the sprint goal?',
        why: 'Checks real team communication and scope management rather than silent delays.',
        tip: 'Flag the blocker early in daily standup, split out an MVP slice with the Product Owner, and preserve core sprint commitments.'
    },
    'scrum': {
        q: 'How do Sprint Planning, Daily Standup, Sprint Review, and Retrospective each serve a different feedback loop?',
        why: 'Verifies collaborative delivery habits in cross-functional product teams.',
        tip: 'Planning aligns scope, Standup unblocks daily work, Review demos working software to stakeholders, Retro improves team process.'
    },
    'performance optimization': {
        q: 'How would you systematically diagnose whether a slow web page is bottlenecked by bundle size, slow API calls, or main-thread rendering?',
        why: 'Tests evidence-based profiling over random guessing.',
        tip: 'Measure first with Chrome DevTools Performance/Network tabs and Lighthouse (LCP, INP, CLS), then fix the biggest measured bottleneck.'
    },
    'unit testing': {
        q: 'What makes a unit test brittle vs valuable, and how do you decide what to unit test vs integration test?',
        why: 'Screens for engineering maturity around testing pyramid trade-offs.',
        tip: 'Test public behavior and edge cases—not private internals—so refactoring doesn\'t break tests; use integration tests for DB/API wiring.'
    },
    'security': {
        q: 'Explain how XSS (Cross-Site Scripting) and SQL Injection happen, and the exact defensive coding fix for each.',
        why: 'Mandatory application security check for full-stack and backend roles.',
        tip: 'Prevent SQLi with parameterized queries/prepared statements; prevent XSS with context-aware output escaping and strict CSP headers.'
    },
    'owasp': {
        q: 'Pick two risks from the OWASP Top 10 (e.g. Broken Access Control, Injection) and explain how you test for them before release.',
        why: 'Tests proactive secure-coding awareness beyond functional happy paths.',
        tip: 'Verify server-side ownership checks on every object ID (preventing IDOR) and validate/parameterize all untrusted inputs.'
    }
};

function buildVariedGapFallback(item, idx, roleName, bridgeStack) {
    const skill = item.name;
    const cat = item.category || 'technicalSkills';
    const variant = idx % 3;

    if (cat === 'toolsAndCloud') {
        const templates = [
            {
                q: `This ${roleName} role lists "${skill}" in its tooling stack. Where in the development or deployment lifecycle is "${skill}" used, and what comparable tool from (${bridgeStack}) gives you a head start?`,
                why: `Teams want to know how fast you can pick up "${skill}" without slowing down sprint onboarding.`,
                tip: `Map "${skill}" to its equivalent stage (build, test, cloud, or monitoring), compare it with a tool you already know from ${bridgeStack}, and mention a 2-day hands-on sandbox plan.`
            },
            {
                q: `Suppose a production workflow using "${skill}" fails during a release for "${roleName}". What core concepts of "${skill}" would you learn first to debug it safely?`,
                why: `Tests practical tool troubleshooting mindset rather than memorizing menu options.`,
                tip: `Focus on three fundamentals: configuration/auth setup, reading logs/status diagnostics in "${skill}", and safe rollback checks.`
            },
            {
                q: `How does integrating "${skill}" alongside ${bridgeStack} improve team speed or reliability compared to manual steps?`,
                why: `Assesses whether you understand why engineering teams adopt "${skill}", not just its name.`,
                tip: `Highlight automation, repeatability, and fewer human errors—then connect it directly to a project workflow from your resume.`
            }
        ];
        return templates[variant];
    }

    if (cat === 'domainAndMethods') {
        const templates = [
            {
                q: `The JD emphasizes "${skill}", which isn't explicitly named in your resume. Describe a real project decision where you applied the same principle—even without using the formal label "${skill}".`,
                why: `Often candidates practice a methodology in college/work without naming the keyword on their resume.`,
                tip: `Pull one concrete story from your ${bridgeStack} project (e.g. handling edge cases, team handoffs, or code reviews) and connect it directly to "${skill}".`
            },
            {
                q: `If you join as "${roleName}", how would adopting "${skill}" change the way you design, test, or collaborate on features in week one?`,
                why: `Evaluates engineering maturity and readiness for structured team processes.`,
                tip: `Give two concrete habits you would follow from day one (e.g. clear acceptance criteria, measurable benchmarks, or peer feedback loops).`
            },
            {
                q: `What trade-offs or common mistakes do developers make when practicing "${skill}" poorly in fast-moving teams?`,
                why: `Shows critical thinking—knowing when a practice helps vs becomes ceremony.`,
                tip: `Balance speed with quality: explain avoiding over-engineering while keeping clear documentation and measurable outcomes.`
            }
        ];
        return templates[variant];
    }

    const techTemplates = [
        {
            q: `For "${roleName}", "${skill}" is a core technical gap on your resume. What problem was "${skill}" built to solve, and how does it compare with ${bridgeStack} that you already know?`,
            why: `Interviewers test conceptual transferability—whether your ${bridgeStack} skills help you ramp up fast on "${skill}".`,
            tip: `Compare execution model, strengths, and ideal use cases of "${skill}" against ${bridgeStack}, and highlight a small prototype you can build this weekend.`
        },
        {
            q: `If you had 48 hours to build a mini-project using "${skill}" for "${roleName}", what core features and best practices would you demonstrate first?`,
            why: `Measures self-learning speed and practical engineering curiosity over passive excuses.`,
            tip: `Outline a concrete 3-step build: setup & clean architecture, one core real-world workflow in "${skill}", plus error handling and tests.`
        },
        {
            q: `Where do developers commonly hit performance or maintainability bugs when using "${skill}", and how would you prevent them early?`,
            why: `Probes debugging instincts even on unfamiliar technologies.`,
            tip: `Discuss input validation, state/data boundary checks, automated tests, and profiling bottlenecks before optimizing.`
        }
    ];
    return techTemplates[variant];
}

/**
 * Generates personalized Interview & Viva questions from:
 * 1) Missing JD skills (Gap Defense),
 * 2) Actual resume bullets with metrics/claims (Claim Verification),
 * 3) Target role + matched tech stack (Role & Architecture Deep-Dive).
 */
function generateInterviewPrepKit(resumeText, jobText, evaluation, roleName = 'Target Role') {
    const questions = [];
    const matchedNames = (evaluation.allMatched || []).map(m => m.name);
    const missingItems = evaluation.allMissing || [];
    const bridgeStack = matchedNames.slice(0, 3).join(', ') || 'your core projects';

    // 1. Gap Defense Questions (up to 4 from missing technical/tool keywords)
    const prioritizedMissing = [
        ...missingItems.filter(i => i.category === 'technicalSkills' || i.category === 'toolsAndCloud'),
        ...missingItems.filter(i => i.category === 'domainAndMethods')
    ].slice(0, 4);

    prioritizedMissing.forEach((item, idx) => {
        const key = item.name.toLowerCase();
        const kb = SKILL_INTERVIEW_KB[key];
        const varied = kb || buildVariedGapFallback(item, idx, roleName, bridgeStack);

        questions.push({
            id: `gap_${idx + 1}`,
            category: 'gap',
            categoryLabel: 'Skill Gap Trap',
            focusTag: `Missing: ${item.name}`,
            question: varied.q,
            whyAsked: varied.why,
            answerFramework: varied.tip
        });
    });

    // 2. Claim & Metric Cross-Questions (extracted from actual resume bullets)
    const rawLines = (resumeText || '')
        .split(/\r?\n/)
        .map(l => l.replace(/^[-•*\u2022\s]+/, '').trim())
        .filter(l => l.length >= 28 && l.length <= 260);

    const metricRe = new RegExp(METRIC_REGEX_PATTERN, 'i');
    const claimLines = rawLines.filter(l => metricRe.test(l) && !/@|linkedin\.com|github\.com/i.test(l));

    claimLines.slice(0, 3).forEach((line, idx) => {
        const snippet = line.length > 125 ? line.slice(0, 122) + '...' : line;
        const metricHit = (line.match(metricRe) || ['that result'])[0];
        const relatedSkill = matchedNames.find(s => new RegExp(`\\b${escapeRegExp(s)}\\b`, 'i').test(line)) || matchedNames[idx] || matchedNames[0] || 'your stack';

        const claimVariants = [
            {
                q: `You wrote: "${snippet}". Exactly how did you measure "${metricHit}", what was the before/after baseline, and how did ${relatedSkill} contribute?`,
                why: `Verifies whether "${metricHit}" came from real profiling/analytics rather than a rough guess.`,
                tip: `Give exact before -> after numbers, name the measurement tool (e.g. Lighthouse, query profiler, logs), and highlight your own contribution in ${relatedSkill}.`
            },
            {
                q: `Regarding your bullet "${snippet}" — what was the hardest technical bottleneck or failure edge case you ran into while delivering "${metricHit}"?`,
                why: `Probes deep hands-on ownership: anyone who truly built the feature remembers what broke along the way.`,
                tip: `Describe one concrete bug or bottleneck, the alternatives you rejected, and why your ${relatedSkill} fix held up under load.`
            },
            {
                q: `Looking at "${snippet}", if the scale or dataset grew 10x tomorrow, which part of your ${relatedSkill} solution would break first and how would you redesign it?`,
                why: `Tests scalability and architectural foresight behind your past achievements.`,
                tip: `Identify the first bottleneck (DB queries, memory, network round-trips) and explain caching, indexing, or async queues you'd introduce next.`
            }
        ];
        const variant = claimVariants[idx % claimVariants.length];

        questions.push({
            id: `claim_${idx + 1}`,
            category: 'claim',
            categoryLabel: 'Resume Claim Audit',
            focusTag: `Metric: ${metricHit}`,
            question: variant.q,
            whyAsked: variant.why,
            answerFramework: variant.tip
        });
    });

    // Fallback if resume has no numeric claim lines yet
    if (claimLines.length === 0) {
        const topMatched = matchedNames.slice(0, 2);
        topMatched.forEach((skill, idx) => {
            const isFirst = idx === 0;
            questions.push({
                id: `claim_fb_${idx + 1}`,
                category: 'claim',
                categoryLabel: 'Stack Verification',
                focusTag: `Claimed: ${skill}`,
                question: isFirst
                    ? `You listed "${skill}" on your resume without attached performance numbers. Walk through a real bug or bottleneck you solved using ${skill} and how you verified the fix.`
                    : `In which project did you rely most heavily on "${skill}", and what architectural trade-off did you make that you would improve today?`,
                whyAsked: isFirst
                    ? `When bullets lack metrics, interviewers probe whether "${skill}" was actually used in real debugging.`
                    : `Checks depth of practical decision-making beyond simply listing "${skill}" in a Skills section.`,
                answerFramework: isFirst
                    ? `Explain the problem context, your debugging steps in ${skill}, and add a concrete outcome (latency, error rate, or time saved) to your resume bullet too!`
                    : `Compare two options you considered while building with ${skill}, explain why you chose yours, and state one measurable improvement you'd make next.`
            });
        });
    }

    // 3. Role & Viva Readiness Questions (always 2)
    questions.push({
        id: 'role_1',
        category: 'role',
        categoryLabel: 'Architecture & Viva',
        focusTag: roleName,
        question: `Looking at your background (${bridgeStack}), walk me through the end-to-end architecture of your best project for the "${roleName}" role — data flow, failure handling, and one thing you would redesign today.`,
        whyAsked: 'Tests genuine ownership, system-level thinking, and whether you understand design trade-offs beyond tutorials.',
        answerFramework: 'Draw a 4-box mental flow: Client -> API/Validation -> Core Logic/DB -> Deployment/Testing. Mention one real limitation and how you would scale it.'
    });

    questions.push({
        id: 'role_2',
        category: 'role',
        categoryLabel: 'HR / Recruiter Screen',
        focusTag: 'Role Fit',
        question: `Why should we shortlist you for "${roleName}" when other candidates may match more checklist keywords, and what will you deliver in your first 30 days?`,
        whyAsked: 'Checks clarity, ownership mindset, and alignment with business impact rather than generic textbook answers.',
        answerFramework: `Lead with your strongest matched strengths (${bridgeStack}), tie them to a measurable achievement from your resume, and propose a concrete 30-day onboarding goal.`
    });

    const counts = {
        all: questions.length,
        gap: questions.filter(q => q.category === 'gap').length,
        claim: questions.filter(q => q.category === 'claim').length,
        role: questions.filter(q => q.category === 'role').length
    };

    return { questions, counts };
}

function setInterviewFilter(filterType) {
    STATE.activeInterviewFilter = filterType;
    const map = {
        all: 'btnInterviewAll',
        gap: 'btnInterviewGap',
        claim: 'btnInterviewClaim',
        role: 'btnInterviewRole'
    };
    Object.values(map).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
    });
    const activeBtn = document.getElementById(map[filterType]);
    if (activeBtn) activeBtn.classList.add('active');

    if (STATE.lastAnalysis) {
        renderInterviewPrepKit(STATE.lastAnalysis);
    }
}

function toggleInterviewAnswer(qId) {
    const ansEl = document.getElementById(`ans_${qId}`);
    const btnEl = document.getElementById(`btnAns_${qId}`);
    if (!ansEl) return;
    const isHidden = ansEl.style.display === 'none' || !ansEl.style.display;
    ansEl.style.display = isHidden ? 'block' : 'none';
    if (btnEl) btnEl.textContent = isHidden ? 'Hide Answer Strategy' : 'Show Answer Strategy';
}

function toggleQuestionPracticed(qId) {
    STATE.practicedQuestions[qId] = !STATE.practicedQuestions[qId];
    if (STATE.lastAnalysis) {
        renderInterviewPrepKit(STATE.lastAnalysis);
    }
}

function copyInterviewPrepKit() {
    const prep = STATE.lastAnalysis && STATE.lastAnalysis.interviewPrep;
    if (!prep || !prep.questions.length) return;

    const text = prep.questions.map((q, idx) => (
        `${idx + 1}. [${q.categoryLabel} | ${q.focusTag}]\nQ: ${q.question}\nWhy Asked: ${q.whyAsked}\nAnswer Strategy: ${q.answerFramework}`
    )).join('\n\n');

    navigator.clipboard.writeText(text).then(() => {
        showToast('Personalized Interview Prep Kit copied!', 'success');
    }).catch(() => {
        showToast('Clipboard access denied.', 'error');
    });
}

function renderInterviewPrepKit(data) {
    const prep = data.interviewPrep;
    if (!prep) return;

    const { questions, counts } = prep;
    const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setTxt('countIntAll', counts.all);
    setTxt('countIntGap', counts.gap);
    setTxt('countIntClaim', counts.claim);
    setTxt('countIntRole', counts.role);

    const practicedCount = questions.filter(q => STATE.practicedQuestions[q.id]).length;
    const pct = questions.length > 0 ? Math.round((practicedCount / questions.length) * 100) : 0;
    const fillEl = document.getElementById('interviewReadinessFill');
    const textEl = document.getElementById('interviewReadinessText');
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (textEl) textEl.textContent = `${practicedCount} / ${questions.length} Practiced (${pct}%)`;

    const listEl = document.getElementById('interviewQuestionsList');
    if (!listEl) return;

    const filter = STATE.activeInterviewFilter || 'all';
    const filtered = filter === 'all' ? questions : questions.filter(q => q.category === filter);

    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="empty-state-inline">No questions in this filter category for the current resume & JD.</div>`;
        return;
    }

    listEl.innerHTML = filtered.map((q, idx) => {
        const done = !!STATE.practicedQuestions[q.id];
        return `<div class="interview-q-card ${done ? 'practiced' : ''}">
            <div class="interview-q-top">
                <div class="interview-q-badges">
                    <span class="iq-cat-badge ${q.category}">${escapeHtml(q.categoryLabel)}</span>
                    <span class="iq-focus-tag">${escapeHtml(q.focusTag)}</span>
                </div>
                <label class="iq-practice-check no-print">
                    <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleQuestionPracticed('${q.id}')">
                    <span>${done ? 'Practiced' : 'Mark Practiced'}</span>
                </label>
            </div>
            <h4 class="interview-q-text">Q${idx + 1}. ${escapeHtml(q.question)}</h4>
            <p class="interview-q-why"><strong>Why Interviewers Ask This:</strong> ${escapeHtml(q.whyAsked)}</p>
            <div class="interview-q-actions no-print">
                <button type="button" class="btn btn-outline-xs" id="btnAns_${q.id}" onclick="toggleInterviewAnswer('${q.id}')">Show Answer Strategy</button>
            </div>
            <div class="interview-answer-box" id="ans_${q.id}" style="display: none;">
                <strong>30-Second Answer Framework:</strong> ${escapeHtml(q.answerFramework)}
            </div>
        </div>`;
    }).join('');
}

// ==========================================================================
// 9G. FEATURE #7: AUTO-TAILORED COMPANY RESUME GENERATOR
// ==========================================================================

const SKILL_DISPLAY_MAP = {
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'python': 'Python',
    'java': 'Java',
    'c#': 'C#',
    'c++': 'C++',
    '.net': '.NET',
    '.net core': '.NET Core',
    'asp.net': 'ASP.NET',
    't-sql': 'T-SQL',
    'sql': 'SQL',
    'postgresql': 'PostgreSQL',
    'mysql': 'MySQL',
    'mongodb': 'MongoDB',
    'redis': 'Redis',
    'html5': 'HTML5',
    'css3': 'CSS3',
    'css': 'CSS',
    'sass': 'Sass/SCSS',
    'tailwind css': 'Tailwind CSS',
    'react': 'React',
    'next.js': 'Next.js',
    'redux': 'Redux',
    'angular': 'Angular',
    'node.js': 'Node.js',
    'nodejs': 'Node.js',
    'express': 'Express.js',
    'spring boot': 'Spring Boot',
    'django': 'Django',
    'fastapi': 'FastAPI',
    'graphql': 'GraphQL',
    'rest api': 'REST API',
    'restful api': 'RESTful APIs',
    'microservices': 'Microservices',
    'aws': 'AWS',
    'azure': 'Microsoft Azure',
    'gcp': 'Google Cloud (GCP)',
    'docker': 'Docker',
    'kubernetes': 'Kubernetes',
    'ci/cd': 'CI/CD',
    'github actions': 'GitHub Actions',
    'git': 'Git',
    'github': 'GitHub',
    'jest': 'Jest',
    'junit': 'JUnit',
    'selenium': 'Selenium',
    'cypress': 'Cypress',
    'oop': 'OOP',
    'agile': 'Agile',
    'scrum': 'Scrum',
    'devops': 'DevOps',
    'unit testing': 'Unit Testing',
    'system design': 'System Design',
    'data structures': 'Data Structures',
    'algorithms': 'Algorithms',
    'machine learning': 'Machine Learning',
    'deep learning': 'Deep Learning',
    'nlp': 'NLP',
    'power bi': 'Power BI',
    'tableau': 'Tableau'
};

function formatSkillDisplayName(skill) {
    const key = String(skill || '').toLowerCase();
    if (SKILL_DISPLAY_MAP[key]) return SKILL_DISPLAY_MAP[key];
    return skill.replace(/\b[a-z]/g, c => c.toUpperCase());
}

/**
 * Parses raw resume text into structured sections so tailored upgrades
 * preserve the user's real identity, experience, and education.
 */
function parseResumeIntoSections(resumeText) {
    const lines = (resumeText || '').split(/\r?\n/).map(l => l.trim());
    const result = {
        name: '',
        headline: '',
        contactLine: '',
        summary: [],
        skills: [],
        experience: [],
        projects: [],
        education: []
    };

    const sectionMatchers = [
        { key: 'summary', re: /^(?:professional\s+)?(?:summary|profile|objective|about\s+me)\s*:?$/i },
        { key: 'skills', re: /^(?:technical\s+)?(?:skills|core\s+competencies|technologies|tech\s+stack)\s*:?$/i },
        { key: 'experience', re: /^(?:professional\s+|work\s+)?(?:experience|employment|work\s+history|internships?)\s*:?$/i },
        { key: 'projects', re: /^(?:key\s+|academic\s+|personal\s+)?projects?\s*:?$/i },
        { key: 'education', re: /^education(?:\s*&\s*certifications?)?\s*:?$/i }
    ];

    let currentSection = 'header';
    const headerLines = [];

    lines.forEach(line => {
        if (!line) return;
        const matchedHeading = sectionMatchers.find(m => m.re.test(line));
        if (matchedHeading) {
            currentSection = matchedHeading.key;
            return;
        }
        if (currentSection === 'header') {
            headerLines.push(line);
        } else {
            result[currentSection].push(line);
        }
    });

    if (headerLines.length > 0) result.name = headerLines[0];
    const contactIdx = headerLines.findIndex((l, idx) => idx > 0 && /(@|\+?\d{3}[-.\s]?\d{3}|linkedin|github)/i.test(l));
    if (contactIdx > -1) {
        result.contactLine = headerLines[contactIdx];
        if (contactIdx > 1) result.headline = headerLines[1];
    } else if (headerLines.length > 1) {
        result.headline = headerLines[1];
    }

    return result;
}

/**
 * Automatically builds a company-optimized resume from the user's resume + target JD,
 * highlighting exact gaps to close and calculating Before -> After ATS score lift.
 */
function generateCompanyTailoredResume(resumeText, jobText, evaluation, roleName = 'Target Role') {
    const parsed = parseResumeIntoSections(resumeText);
    const taxonomySet = new Set([
        ...TAXONOMY.technicalSkills,
        ...TAXONOMY.toolsAndCloud,
        ...TAXONOMY.domainAndMethods
    ]);

    const cleanMatched = (evaluation.allMatched || []).filter(i => taxonomySet.has(i.name.toLowerCase()));
    const cleanMissing = [
        ...(evaluation.categories.technicalSkills || []).filter(i => !i.matched),
        ...(evaluation.categories.toolsAndCloud || []).filter(i => !i.matched),
        ...(evaluation.categories.domainAndMethods || []).filter(i => !i.matched && taxonomySet.has(i.name.toLowerCase()))
    ];

    const gapsToCover = cleanMissing.slice(0, 8).map(item => ({
        name: formatSkillDisplayName(item.name),
        rawName: item.name,
        category: item.category === 'technicalSkills'
            ? 'Core Tech'
            : item.category === 'toolsAndCloud' ? 'Tool / Cloud' : 'Practice'
    }));

    const matchedDisplay = cleanMatched.slice(0, 10).map(i => formatSkillDisplayName(i.name));
    const missingDisplay = gapsToCover.map(g => g.name);

    const candidateName = parsed.name || 'Your Full Name';
    const targetHeadline = `${roleName}`;
    const contactLine = parsed.contactLine || 'email@example.com | +91-XXXXXXXXXX | linkedin.com/in/your-profile | github.com/your-handle';

    const originalSummary = parsed.summary.join(' ');
    const matchedStr = matchedDisplay.slice(0, 5).join(', ') || 'full-stack software development';
    const gapBridgeStr = missingDisplay.slice(0, 4).join(', ');

    const tailoredSummary = originalSummary
        ? `${originalSummary} Actively tailored for ${roleName} with hands-on capability in ${matchedStr}${gapBridgeStr ? `, complemented by targeted readiness in ${gapBridgeStr}` : ''}.`
        : `Results-oriented engineer targeting ${roleName}, bringing verified experience in ${matchedStr}${gapBridgeStr ? ` along with focused alignment in ${gapBridgeStr}` : ''} to build scalable, production-grade systems.`;

    // Build categorized Skills lines merging matched + company missing skills
    const techMatched = (evaluation.categories.technicalSkills || []).filter(i => i.matched).map(i => formatSkillDisplayName(i.name));
    const techMissing = (evaluation.categories.technicalSkills || []).filter(i => !i.matched).map(i => formatSkillDisplayName(i.name));
    const toolsMatched = (evaluation.categories.toolsAndCloud || []).filter(i => i.matched).map(i => formatSkillDisplayName(i.name));
    const toolsMissing = (evaluation.categories.toolsAndCloud || []).filter(i => !i.matched).map(i => formatSkillDisplayName(i.name));
    const domainMatched = (evaluation.categories.domainAndMethods || [])
        .filter(i => i.matched && taxonomySet.has(i.name.toLowerCase()))
        .map(i => formatSkillDisplayName(i.name));
    const domainMissing = (evaluation.categories.domainAndMethods || [])
        .filter(i => !i.matched && taxonomySet.has(i.name.toLowerCase()))
        .map(i => formatSkillDisplayName(i.name));

    const skillGroups = [
        { label: 'Languages & Frameworks', existing: techMatched, added: techMissing },
        { label: 'Cloud, Databases & Tools', existing: toolsMatched, added: toolsMissing },
        { label: 'Engineering Practices', existing: domainMatched, added: domainMissing }
    ].filter(g => g.existing.length > 0 || g.added.length > 0);

    // Pick top 3-4 gap skills to generate tailored STAR bullets
    const bulletGaps = cleanMissing.slice(0, 4);
    const recommendedBullets = bulletGaps.map(item => ({
        skill: formatSkillDisplayName(item.name),
        text: generateStarBullet(item.name)
    }));

    const baseExperience = parsed.experience.length > 0
        ? parsed.experience
        : (parsed.projects.length > 0 ? parsed.projects : ['- Built and deployed full-stack academic/personal projects with clean version control and testing.']);

    const baseEducation = parsed.education.length > 0
        ? parsed.education
        : ['B.Tech / Bachelor of Engineering in Computer Science | University Name (2022 - 2026)'];

    // Assemble Clean Plain Text Version
    const skillLinesText = skillGroups.map(g => {
        const merged = [...g.existing, ...g.added];
        return `${g.label}: ${merged.join(', ')}`;
    });

    const plainLines = [
        candidateName,
        targetHeadline,
        contactLine,
        '',
        'SUMMARY',
        tailoredSummary,
        '',
        'TECHNICAL SKILLS',
        ...skillLinesText,
        '',
        'EXPERIENCE & PROJECTS',
        ...baseExperience,
        ...recommendedBullets.map(b => `- ${b.text}`),
        '',
        'EDUCATION',
        ...baseEducation
    ];

    const plainText = plainLines.join('\n');
    const afterEval = evaluateResumeAgainstJob(plainText, jobText);

    return {
        roleName,
        beforeScore: evaluation.score,
        afterScore: afterEval.score,
        scoreDelta: Math.max(0, afterEval.score - evaluation.score),
        gapsToCover,
        candidateName,
        targetHeadline,
        contactLine,
        originalSummary,
        tailoredSummary,
        gapBridgeStr,
        skillGroups,
        baseExperience,
        recommendedBullets,
        baseEducation,
        plainText
    };
}

function switchTailoredCompany(companyKey) {
    if (!SAMPLE_JOBS[companyKey]) return;
    const selectEl = document.getElementById('sampleJobSelect');
    if (selectEl) selectEl.value = companyKey;
    loadSelectedSampleJob(companyKey);

    const resume = getActiveResumeText() || SAMPLE_RESUME;
    const textarea = document.getElementById('resume');
    if (textarea && !textarea.value.trim()) {
        textarea.value = resume;
        STATE.resumeText = resume;
        updateResumeCharCount();
    }

    const job = document.getElementById('jobDesc').value.trim();
    const roleName = document.getElementById('targetRoleName').value.trim() || SAMPLE_JOBS[companyKey].title;
    finishAnalysis(resume, job, roleName);
}

function setTailoredViewMode(mode) {
    STATE.tailoredViewMode = mode;
    const btnHi = document.getElementById('btnTailoredHighlighted');
    const btnCl = document.getElementById('btnTailoredClean');
    if (btnHi) btnHi.classList.toggle('active', mode === 'highlighted');
    if (btnCl) btnCl.classList.toggle('active', mode === 'clean');
    if (STATE.lastAnalysis) {
        renderCompanyResumeBuilder(STATE.lastAnalysis);
    }
}

function copyTailoredResume() {
    const tr = STATE.lastAnalysis && STATE.lastAnalysis.tailoredResume;
    if (!tr || !tr.plainText) return;
    navigator.clipboard.writeText(tr.plainText).then(() => {
        showToast(`Tailored resume for "${tr.roleName}" copied!`, 'success');
    }).catch(() => {
        showToast('Clipboard access denied.', 'error');
    });
}

function downloadTailoredResumeTxt() {
    const tr = STATE.lastAnalysis && STATE.lastAnalysis.tailoredResume;
    if (!tr || !tr.plainText) return;
    const safeSlug = tr.roleName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'tailored_resume';
    const blob = new Blob([tr.plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}_resume.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded clean ATS resume (.txt)', 'success');
}

function downloadTailoredResumeDoc() {
    const tr = STATE.lastAnalysis && STATE.lastAnalysis.tailoredResume;
    if (!tr) return;
    const safeSlug = tr.roleName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'tailored_resume';
    const expHtml = [...tr.baseExperience, ...tr.recommendedBullets.map(b => `- ${b.text}`)]
        .map(line => `<p style="margin:2px 0;font-size:10.5pt;">${escapeHtml(line)}</p>`).join('');
    const skillsHtml = tr.skillGroups
        .map(g => `<p style="margin:2px 0;font-size:10.5pt;"><strong>${escapeHtml(g.label)}:</strong> ${escapeHtml([...g.existing, ...g.added].join(', '))}</p>`).join('');
    const eduHtml = tr.baseEducation
        .map(line => `<p style="margin:2px 0;font-size:10.5pt;">${escapeHtml(line)}</p>`).join('');

    const docHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(tr.candidateName)} - ${escapeHtml(tr.roleName)}</title></head>
    <body style="font-family:Calibri,Arial,sans-serif;color:#111827;line-height:1.4;margin:32px;">
        <h1 style="margin:0;font-size:18pt;">${escapeHtml(tr.candidateName)}</h1>
        <p style="margin:2px 0;font-size:11pt;color:#4f46e5;font-weight:bold;">${escapeHtml(tr.targetHeadline)}</p>
        <p style="margin:2px 0 10px 0;font-size:9.5pt;color:#4b5563;">${escapeHtml(tr.contactLine)}</p>
        <h3 style="border-bottom:1px solid #cbd5e1;padding-bottom:2px;margin:12px 0 4px 0;font-size:11.5pt;">SUMMARY</h3>
        <p style="margin:2px 0;font-size:10.5pt;">${escapeHtml(tr.tailoredSummary)}</p>
        <h3 style="border-bottom:1px solid #cbd5e1;padding-bottom:2px;margin:12px 0 4px 0;font-size:11.5pt;">TECHNICAL SKILLS</h3>
        ${skillsHtml}
        <h3 style="border-bottom:1px solid #cbd5e1;padding-bottom:2px;margin:12px 0 4px 0;font-size:11.5pt;">EXPERIENCE &amp; PROJECTS</h3>
        ${expHtml}
        <h3 style="border-bottom:1px solid #cbd5e1;padding-bottom:2px;margin:12px 0 4px 0;font-size:11.5pt;">EDUCATION</h3>
        ${eduHtml}
    </body></html>`;

    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}_resume.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded MS Word resume (.doc)', 'success');
}

function applyTailoredToSimulator() {
    const tr = STATE.lastAnalysis && STATE.lastAnalysis.tailoredResume;
    const simInput = document.getElementById('simulatorResumeInput');
    if (!tr || !simInput) return;
    simInput.value = tr.plainText;
    runSimulatorUpdate();
    simInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('Tailored resume loaded into What-If Simulator!', 'success');
}

function renderCompanyResumeBuilder(data) {
    const tr = data.tailoredResume;
    if (!tr) return;

    // 1. Quick Company Switcher
    const switcherEl = document.getElementById('companyQuickSwitcher');
    const selectedSampleKey = (document.getElementById('sampleJobSelect') && document.getElementById('sampleJobSelect').value) || '';
    if (switcherEl) {
        switcherEl.innerHTML = COMPANY_SAMPLE_KEYS.map(key => {
            const job = SAMPLE_JOBS[key];
            if (!job) return '';
            const shortName = job.title.split('—')[0].trim();
            const isActive = selectedSampleKey === key;
            return `<button type="button" class="company-switch-chip ${isActive ? 'active' : ''}" onclick="switchTailoredCompany('${key}')">${escapeHtml(shortName)}</button>`;
        }).join('');
    }

    // 2. Score Banner
    const setTxt = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
    };
    setTxt('tailoredTargetBadge', `Target: ${tr.roleName}`);
    setTxt('tailoredBeforeScore', `${tr.beforeScore}%`);
    setTxt('tailoredAfterScore', `${tr.afterScore}%`);
    const deltaEl = document.getElementById('tailoredDeltaBadge');
    if (deltaEl) {
        deltaEl.textContent = `+${tr.scoreDelta}% ATS Boost`;
        deltaEl.className = `sim-delta-badge ${tr.scoreDelta > 0 ? 'positive' : 'neutral'}`;
    }

    // 3. Gaps to Complete ("Ye kami hai — inko pura karoge to ye best resume banega")
    const gapsEl = document.getElementById('tailoredGapsContainer');
    if (gapsEl) {
        if (tr.gapsToCover.length === 0) {
            gapsEl.innerHTML = `<span class="tailored-gap-clear">✓ Zero critical technical gaps missing! Your resume already covers the core keywords for this role.</span>`;
        } else {
            gapsEl.innerHTML = tr.gapsToCover.map(g => (
                `<span class="tailored-gap-chip"><strong>+ ${escapeHtml(g.name)}</strong> <small>${escapeHtml(g.category)}</small></span>`
            )).join('');
        }
    }

    // 4. Tailored Resume Document Preview (Highlighted Diff vs Clean Final)
    const previewEl = document.getElementById('tailoredResumePreview');
    if (!previewEl) return;

    const isHighlighted = (STATE.tailoredViewMode || 'highlighted') === 'highlighted';

    if (!isHighlighted) {
        previewEl.innerHTML = `<pre class="tailored-clean-pre">${escapeHtml(tr.plainText)}</pre>`;
        return;
    }

    const summaryHtml = tr.originalSummary
        ? `${escapeHtml(tr.originalSummary)} <span class="tr-added-inline" title="Tailored Summary Bridge">Actively tailored for ${escapeHtml(tr.roleName)} with hands-on capability in ${escapeHtml(tr.tailoredSummary.slice(tr.originalSummary.length).replace(/^.*capability in /i, ''))}</span>`
        : `<span class="tr-added-inline">${escapeHtml(tr.tailoredSummary)}</span>`;

    const skillsHtml = tr.skillGroups.map(g => {
        const existingSpans = g.existing.map(s => `<span class="tr-skill-keep">${escapeHtml(s)}</span>`);
        const addedSpans = g.added.map(s => `<span class="tr-skill-add" title="Missing in your current resume — added for ${escapeHtml(tr.roleName)}">+ ${escapeHtml(s)}</span>`);
        return `<div class="tr-skill-row"><strong>${escapeHtml(g.label)}:</strong> ${[...existingSpans, ...addedSpans].join(' ')}</div>`;
    }).join('');

    const expExistingHtml = tr.baseExperience.map(line => `<div class="tr-line-keep">${escapeHtml(line)}</div>`).join('');
    const expAddedHtml = tr.recommendedBullets.map(b => (
        `<div class="tr-line-add"><span class="tr-add-tag">+ Added for ${escapeHtml(b.skill)}</span> - ${escapeHtml(b.text)}</div>`
    )).join('');
    const eduHtml = tr.baseEducation.map(line => `<div class="tr-line-keep">${escapeHtml(line)}</div>`).join('');

    previewEl.innerHTML = `
        <div class="tr-doc-sheet">
            <div class="tr-doc-header">
                <div class="tr-doc-name">${escapeHtml(tr.candidateName)}</div>
                <div class="tr-doc-role">${escapeHtml(tr.targetHeadline)} <span class="tr-add-tag">Role-Aligned</span></div>
                <div class="tr-doc-contact">${escapeHtml(tr.contactLine)}</div>
            </div>

            <div class="tr-doc-section">
                <div class="tr-sec-title">SUMMARY</div>
                <p class="tr-sec-body">${summaryHtml}</p>
            </div>

            <div class="tr-doc-section">
                <div class="tr-sec-title">TECHNICAL SKILLS</div>
                ${skillsHtml}
            </div>

            <div class="tr-doc-section">
                <div class="tr-sec-title">EXPERIENCE &amp; PROJECTS</div>
                ${expExistingHtml}
                ${expAddedHtml}
            </div>

            <div class="tr-doc-section">
                <div class="tr-sec-title">EDUCATION</div>
                ${eduHtml}
            </div>
        </div>
    `;
}

// ==========================================================================
// 10. LOCAL SCAN HISTORY
// ==========================================================================

function getScanHistory() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveScanToHistory(entry) {
    try {
        const history = getScanHistory();
        history.unshift(entry);
        // Keep last 15 scans
        const trimmed = history.slice(0, 15);
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
        updateHistoryBadge();
    } catch (err) {
        console.warn('Could not save to history:', err);
    }
}

function updateHistoryBadge() {
    const history = getScanHistory();
    const badge = document.getElementById('historyBadgeCount');
    if (badge) badge.textContent = history.length;
}

function openHistoryModal() {
    const modal = document.getElementById('historyModal');
    const container = document.getElementById('historyListContainer');
    if (!modal || !container) return;

    const history = getScanHistory();

    if (history.length === 0) {
        container.innerHTML = `<div class="empty-history-box">
            <div class="empty-history-icon">📭</div>
            <p><strong>No scan history yet</strong></p>
            <p style="font-size:0.82rem; color:var(--text-muted); margin-top:4px;">Run an ATS resume analysis to save summary scores locally.</p>
        </div>`;
    } else {
        container.innerHTML = history.map(item => {
            return `<div class="history-item-card">
                <div class="history-item-left">
                    <div class="history-score-badge">${item.score}%</div>
                    <div class="history-info">
                        <div class="history-role">${item.roleName || 'Job Match Scan'}</div>
                        <div class="history-meta">${item.date} • ${item.matchedCount} matched / ${item.missingCount} missing</div>
                    </div>
                </div>
                <button type="button" class="history-delete-btn" onclick="deleteHistoryItem('${item.id}', event)" title="Delete scan">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>`;
        }).join('');
    }

    modal.style.display = 'flex';
}

function closeHistoryModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains('modal-close-btn')) {
        return;
    }
    const modal = document.getElementById('historyModal');
    if (modal) modal.style.display = 'none';
}

function deleteHistoryItem(id, event) {
    if (event) event.stopPropagation();
    let history = getScanHistory();
    history = history.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    updateHistoryBadge();
    openHistoryModal();
    showToast('Scan deleted from history', 'info');
}

function clearAllHistory() {
    if (!confirm('Are you sure you want to clear your entire local scan history?')) return;
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    updateHistoryBadge();
    openHistoryModal();
    showToast('Scan history cleared', 'info');
}

// ==========================================================================
// 11. EXPORT & UTILITY ACTIONS
// ==========================================================================

function exportPrintReport() {
    if (!STATE.lastAnalysis) {
        showToast('Please analyze your resume before exporting report.', 'error');
        return;
    }
    window.print();
}

function startNewScan() {
    clearAll();
    const workspace = document.getElementById('workspace');
    if (workspace) workspace.scrollIntoView({ behavior: 'smooth' });
    showToast('Ready for new resume scan', 'info');
}

function copyKeywordsList() {
    if (!STATE.lastAnalysis) return;
    const filter = STATE.activeKeywordFilter;
    const { allMatched, allMissing } = STATE.lastAnalysis;

    let list = [];
    if (filter === 'matched') list = allMatched.map(i => i.name);
    else if (filter === 'missing') list = allMissing.map(i => i.name);
    else list = [...allMatched.map(i => `${i.name} (Matched)`), ...allMissing.map(i => `${i.name} (Missing)`)];

    if (list.length === 0) {
        showToast('No keywords available to copy.', 'info');
        return;
    }

    navigator.clipboard.writeText(list.join(', ')).then(() => {
        showToast(`Copied ${list.length} keywords to clipboard!`, 'success');
    }).catch(() => {
        showToast('Clipboard access denied.', 'error');
    });
}

function copySuggestionsText() {
    if (!STATE.lastAnalysis || !STATE.lastAnalysis.suggestions) return;
    const text = STATE.lastAnalysis.suggestions.map((s, idx) => {
        return `${idx + 1}. [${s.tag}] ${s.title}\n${s.body}\n${s.example ? s.example.replace(/<[^>]+>/g, '') : ''}`;
    }).join('\n\n');

    navigator.clipboard.writeText(text).then(() => {
        showToast('Recommendations copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Clipboard access denied.', 'error');
    });
}

// ==========================================================================
// 12. DRAG & DROP AND INITIALIZATION
// ==========================================================================

function setupDropZone() {
    const dropZone = document.getElementById('dropZone');
    if (!dropZone) return;

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.add('drag-active');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.remove('drag-active');
        }, false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files.length > 0) {
            processFile(dt.files[0]);
        }
    }, false);

    // Keyboard accessibility for dropzone
    dropZone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            document.getElementById('fileInput').click();
        }
    });
}

// Initialize on page load
function initApp() {
    initTheme();
    setupDropZone();
    updateHistoryBadge();
    init3DTiltCards();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
