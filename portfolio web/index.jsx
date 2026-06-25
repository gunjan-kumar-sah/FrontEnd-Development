import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

function App() {
  const [activeSection, setActiveSection] = useState('home'); // Changed initial section to 'home'
  const [signUpFormData, setSignUpFormData] = useState({ name: '', email: '', password: '' });
  const [contactFormData, setContactFormData] = useState({ name: '', email: '', message: '' });
  const [signUpMessage, setSignUpMessage] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState('');
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Initialize Firebase and handle authentication
  useEffect(() => {
    try {
      const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
      const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};

      if (Object.keys(firebaseConfig).length === 0) {
        console.error("Firebase config is missing. Cannot initialize Firebase.");
        return;
      }

      const app = initializeApp(firebaseConfig);
      const firestoreDb = getFirestore(app);
      const firebaseAuth = getAuth(app);

      setDb(firestoreDb);
      setAuth(firebaseAuth);

      const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
        if (user) {
          setUserId(user.uid);
          setIsAuthReady(true);
        } else {
          // If no user, try to sign in with custom token or anonymously
          try {
            if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
              await signInWithCustomToken(firebaseAuth, __initial_auth_token);
            } else {
              await signInAnonymously(firebaseAuth);
            }
          } catch (error) {
            console.error("Error signing in:", error);
          }
        }
      });

      return () => unsubscribe(); // Cleanup auth listener
    } catch (error) {
      console.error("Error initializing Firebase:", error);
    }
  }, []);

  // Handle sign-up form input changes
  const handleSignUpChange = (e) => {
    const { name, value } = e.target;
    setSignUpFormData({ ...signUpFormData, [name]: value });
  };

  // Handle sign-up form submission
  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setSignUpMessage('Signing up...');

    if (!isAuthReady || !db || !userId) {
      setSignUpMessage('Firebase not ready. Please wait.');
      console.error("Firebase not ready for sign-up submission.");
      return;
    }

    try {
      // Store sign-up data in a 'users' collection under the public path
      const usersCollectionRef = collection(db, `artifacts/${__app_id}/public/data/users`);
      await addDoc(usersCollectionRef, {
        name: signUpFormData.name,
        email: signUpFormData.email,
        timestamp: new Date(),
        userId: userId // Store the user ID associated with this signup
      });
      setSignUpMessage('Sign up successful! Your data has been saved.');
      setSignUpFormData({ name: '', email: '', password: '' }); // Clear form
    } catch (error) {
      console.error("Error signing up:", error);
      setSignUpMessage('Sign up failed. Please try again.');
    }
  };

  // Handle contact form input changes
  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactFormData({ ...contactFormData, [name]: value });
  };

  // Handle contact form submission
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactMessage('Sending message...');

    if (!isAuthReady || !db || !userId) {
      setContactMessage('Firebase not ready. Please wait.');
      console.error("Firebase not ready for contact form submission.");
      return;
    }

    try {
      // Store contact data in a 'contacts' collection under the public path
      const contactsCollectionRef = collection(db, `artifacts/${__app_id}/public/data/contacts`);
      await addDoc(contactsCollectionRef, {
        name: contactFormData.name,
        email: contactFormData.email,
        message: contactFormData.message,
        timestamp: new Date(),
        userId: userId // Store the user ID associated with this contact
      });
      setContactMessage('Message sent successfully! I will get back to you soon.');
      setContactFormData({ name: '', email: '', message: '' }); // Clear form
    } catch (error) {
      console.error("Error sending message:", error);
      setContactMessage('Failed to send message. Please try again.');
    }
  };

  // Sample project data
  const projects = [
    {
      title: "E-commerce Platform Redesign",
      description: "Led the front-end redesign of a large-scale e-commerce website, improving user experience and conversion rates by 15%. Implemented modern React components and integrated with RESTful APIs.",
      link: "#",
      image: "https://placehold.co/400x250/E0F2F7/000?text=Project+1"
    },
    {
      title: "Real-time Chat Application",
      description: "Developed a real-time chat application using WebSockets and Node.js. Features include private messaging, group chats, and message history. Front-end built with React and Tailwind CSS.",
      link: "#",
      image: "https://placehold.co/400x250/E0F2F7/000?text=Project+2"
    },
    {
      title: "Personal Blog & CMS",
      description: "Created a personal blogging platform with a custom Content Management System (CMS) for easy post creation and management. Built with Next.js for server-side rendering and Markdown for content.",
      link: "#",
      image: "https://placehold.co/400x250/E0F2F7/000?text=Project+3"
    },
  ];

  // Sample skills data
  const skills = [
    { name: "HTML5", icon: "https://placehold.co/40x40/E0F2F7/000?text=HTML" },
    { name: "CSS3", icon: "https://placehold.co/40x40/E0F2F7/000?text=CSS" },
    { name: "JavaScript", icon: "https://placehold.co/40x40/E0F2F7/000?text=JS" },
    { name: "React", icon: "https://placehold.co/40x40/E0F2F7/000?text=React" },
    { name: "Tailwind CSS", icon: "https://placehold.co/40x40/E0F2F7/000?text=Tailwind" },
    { name: "Node.js", icon: "https://placehold.co/40x40/E0F2F7/000?text=Node" },
    { name: "Firebase", icon: "https://placehold.co/40x40/E0F2F7/000?text=Firebase" },
    { name: "Git", icon: "https://placehold.co/40x40/E0F2F7/000?text=Git" },
  ];

  // Render the active section based on state
  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg text-center">
            {/* Hero Section */}
            <div className="mb-8">
              <img
                src="https://placehold.co/150x150/E0F2F7/000?text=Profile"
                alt="Profile Picture"
                className="rounded-full mx-auto mb-6 border-4 border-blue-400 shadow-md"
              />
              <h2 className="text-4xl font-extrabold text-gray-900 mb-3">Hi, I'm [Your Name]</h2>
              <p className="text-xl text-gray-700 mb-6">A Passionate Web Developer & Problem Solver</p>
              <p className="text-gray-700 leading-relaxed max-w-2xl mx-auto">
                Welcome to my digital space! I specialize in crafting beautiful and functional web experiences.
                With a strong foundation in front-end technologies and a keen eye for design, I bring ideas to life
                through clean, efficient, and scalable code. Let's build something amazing together!
              </p>
            </div>
          </div>
        );
      case 'about':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold mb-4 text-gray-800">About Me</h2>
            <p className="text-gray-700 leading-relaxed">
              Hello! I'm a passionate developer with a strong interest in building user-friendly and efficient web applications.
              I specialize in front-end development using modern technologies like React and enjoy creating engaging user experiences.
              My journey in tech began with a curiosity for how things work, and it has evolved into a dedication to solving problems
              and bringing ideas to life through code. I'm always eager to learn new technologies and improve my skills.
            </p>
            <p className="mt-4 text-gray-700 leading-relaxed">
              Outside of coding, I enjoy exploring new places, reading, and spending time with my family and friends.
              I believe in continuous learning and always strive to deliver high-quality work.
            </p>
          </div>
        );
      case 'skills':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold mb-6 text-gray-800">My Skills</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {skills.map((skill, index) => (
                <div key={index} className="flex flex-col items-center p-4 bg-gray-50 rounded-lg shadow-sm hover:shadow-md transition duration-300 ease-in-out transform hover:-translate-y-1">
                  <img src={skill.icon} alt={skill.name} className="w-10 h-10 mb-2 rounded-full" />
                  <span className="text-gray-800 font-medium text-center">{skill.name}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'projects':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold mb-6 text-gray-800">My Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {projects.map((project, index) => (
                <div key={index} className="bg-gray-50 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition duration-300 ease-in-out transform hover:-translate-y-1">
                  <img src={project.image} alt={project.title} className="w-full h-48 object-cover" />
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{project.title}</h3>
                    <p className="text-gray-700 mb-4">{project.description}</p>
                    <a
                      href={project.link}
                      className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Project
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'achievements':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold mb-4 text-gray-800">My Achievements</h2>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Completed a full-stack web development bootcamp with distinction.</li>
              <li>Developed and launched a responsive e-commerce platform.</li>
              <li>Contributed to open-source projects, enhancing community tools.</li>
              <li>Awarded 'Innovator of the Year' for a unique mobile application concept.</li>
              <li>Successfully led a team to deliver a complex software solution on time and within budget.</li>
            </ul>
          </div>
        );
      case 'contact':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg max-w-md mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">Contact Me</h2>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label htmlFor="contactName" className="block text-gray-700 text-sm font-bold mb-2">Name:</label>
                <input
                  type="text"
                  id="contactName"
                  name="name"
                  value={contactFormData.name}
                  onChange={handleContactChange}
                  className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>
              <div>
                <label htmlFor="contactEmail" className="block text-gray-700 text-sm font-bold mb-2">Email:</label>
                <input
                  type="email"
                  id="contactEmail"
                  name="email"
                  value={contactFormData.email}
                  onChange={handleContactChange}
                  className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>
              <div>
                <label htmlFor="contactMessage" className="block text-gray-700 text-sm font-bold mb-2">Message:</label>
                <textarea
                  id="contactMessage"
                  name="message"
                  value={contactFormData.message}
                  onChange={handleContactChange}
                  rows="5"
                  className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-400"
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline transition duration-300 ease-in-out transform hover:scale-105"
              >
                Send Message
              </button>
              {contactMessage && <p className="mt-4 text-center text-sm text-gray-600">{contactMessage}</p>}
            </form>
          </div>
        );
      case 'signup':
        return (
          <div className="p-8 bg-white rounded-xl shadow-lg max-w-md mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">Sign Up</h2>
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Name:</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={signUpFormData.name}
                  onChange={handleSignUpChange}
                  className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={signUpFormData.email}
                  onChange={handleSignUpChange}
                  className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-gray-700 text-sm font-bold mb-2">Password:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={signUpFormData.password}
                  onChange={handleSignUpChange}
                  className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-blue-400"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline transition duration-300 ease-in-out transform hover:scale-105"
              >
                Sign Up
              </button>
              {signUpMessage && <p className="mt-4 text-center text-sm text-gray-600">{signUpMessage}</p>}
            </form>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 font-inter flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8">
      {/* Tailwind CSS CDN */}
      <script src="https://cdn.tailwindcss.com"></script>
      {/* Google Fonts - Inter */}
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />

      <style>
        {`
          body {
            font-family: 'Inter', sans-serif;
          }
        `}
      </style>

      <header className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 mb-8 flex flex-col sm:flex-row justify-between items-center">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 sm:mb-0">My Portfolio</h1>
        <nav className="flex flex-wrap justify-center sm:justify-end gap-3">
          <button
            onClick={() => setActiveSection('home')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'home' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveSection('about')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'about' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            About
          </button>
          <button
            onClick={() => setActiveSection('skills')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'skills' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            Skills
          </button>
          <button
            onClick={() => setActiveSection('projects')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'projects' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            Projects
          </button>
          <button
            onClick={() => setActiveSection('achievements')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'achievements' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            Achievements
          </button>
          <button
            onClick={() => setActiveSection('contact')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'contact' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            Contact
          </button>
          <button
            onClick={() => setActiveSection('signup')}
            className={`px-5 py-2 rounded-lg font-semibold transition duration-300 ease-in-out transform hover:scale-105
              ${activeSection === 'signup' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
          >
            Sign Up
          </button>
        </nav>
      </header>

      <main className="w-full max-w-4xl flex-grow">
        {renderSection()}
      </main>

      <footer className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 mt-8 text-center text-gray-600">
        <p>&copy; {new Date().getFullYear()} My Portfolio. All rights reserved.</p>
        {userId && (
          <p className="mt-2 text-sm">
            Your User ID: <span className="font-mono text-blue-700 break-all">{userId}</span>
          </p>
        )}
      </footer>
    </div>
  );
}

export default App;
