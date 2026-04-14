import React, { useState, useEffect } from "react";
import { Container, Button, Card, Image, Dropdown } from "react-bootstrap";
import { useAuth } from "@clerk/clerk-react";
import { progressAPI } from "../../services/api";
import Navbar from "../navbar/CustomNavbar";
import Menu from "../menu/Menu";
import "./Quiz.css";
// import speak from speech;
// Language settings
const languages = {
  en: "English",
  hi: "हिन्दी",
  gu: "ગુજરાતી",
  mr: "मराठी",
  te: "తెలుగు",
  bn: "বাংলা",
  ta: "தமிழ்",
};

// Full set of 25 questions (Numbers, Fruits, Vegetables, Shapes, Colors)
// All Quiz Questions
const allQuestions = [
  {
    question: {
      en: "What is this fruit?",
      hi: "यह कौन सा फल है?",
      gu: "આ કયો ફળ છે?",
      mr: "हा कोणता फल आहे?",
      te: "ఇది ఏ ఫలం?",
      bn: "এটি কোন ফল?",
      ta: "இதெந்த பழம்?",
    },
    image: "../quizimages/apple.jpg",
    options: [
      { text: "Apple", image: "../quizimages/apple.jpg" },
      { text: "Banana", image: "../quizimages/banana.jpg" },
      { text: "Mango", image: "../quizimages/mango.jpg" },
      { text: "Grapes", image: "../quizimages/grapes.jpg" },
    ],
    answer: "Apple",
  },
  {
    question: {
      en: "Which shape is this?",
      hi: "यह कौन सा आकार है?",
      gu: "આ કયું આકાર છે?",
      mr: "हा कोणता आकार आहे?",
      te: "ఇది ఏ ఆకారం?",
      bn: "এটি কোন আকার?",
      ta: "இதெந்த வடிவம்?",
    },
    image: "../quizimages/circle.jpg",
    options: [
      { text: "Square", image: "../quizimages/square.jpg" },
      { text: "Triangle", image: "../quizimages/triangle.jpg" },
      { text: "Circle", image: "../quizimages/circle.jpg" },
      { text: "Rectangle", image: "../quizimages/rectangle.jpg" },
    ],
    answer: "Circle",
  },
  {
    question: {
      en: "What vegetable is this?",
      hi: "यह कौन सी सब्जी है?",
      gu: "આ કઈ શાકભાજી છે?",
      mr: "ही कोणती भाजी आहे?",
      te: "ఇది ఏ కూరగాయ?",
      bn: "এটি কোন সবজি?",
      ta: "இது எந்த காய்கறி?",
    },
    image: "../quizimages/carrot.jpg",
    options: [
      { text: "Tomato", image: "../quizimages/tomato.jpg" },
      { text: "Carrot", image: "../quizimages/carrot.jpg" },
      { text: "Potato", image: "../quizimages/potato.jpg" },
      { text: "Onion", image: "../quizimages/onion.jpg" },
    ],
    answer: "Carrot",
  },
  {
    question: {
      en: "What number is this?",
      hi: "यह कौन सा नंबर है?",
      gu: "આ કયું નંબર છે?",
      mr: "हा कोणता नंबर आहे?",
      te: "ఇది ఏ సంఖ్య?",
      bn: "এটি কোন সংখ্যা?",
      ta: "இது எந்த எண்?",
    },
    image: "../quizimages/5.jpg",
    options: [
      { text: "3", image: "../quizimages/3.jpg" },
      { text: "5", image: "../quizimages/5.jpg" },
      { text: "7", image: "../quizimages/7.jpg" },
      { text: "9", image: "../quizimages/9.jpg" },
    ],
    answer: "5",
  },
  {
    question: {
      en: "Which fruit is red?",
      hi: "कौन सा फल लाल है?",
      gu: "કયો ફળ લાલ છે?",
      mr: "कोणते फळ लाल आहे?",
      te: "ఎది ఎర్రని పండు?",
      bn: "কোন ফল লাল?",
      ta: "எந்த பழம் சிவப்பு?",
    },
    image: "../quizimages/apple.jpg",

    options: [
      { text: "🍎", image: "../quizimages/apple.jpg" },
      { text: "🍌", image: "../quizimages/banana.jpg" },
      { text: "🍇", image: "../quizimages/grapes.jpg" },
    ],
    answer: "🍎",
  },
  {
    question: {
      en: "Which shape has four equal sides?",
      hi: "कौन से आकार के चारों भुजाएँ बराबर होती हैं?",
      gu: "કયા આકારની ચાર બાજુઓ સમાન છે?",
      mr: "कोणत्या आकाराच्या चारही बाजू समान आहेत?",
      te: "ఏ ఆకారానికి నలుగు సమాన భుజాలు ఉంటాయి?",
      bn: "কোন আকৃতির চারটি সমান বাহু রয়েছে?",
      ta: "எந்த வடிவத்தின் நான்கு பக்கங்களும் சமம்?",
    },image: "../quizimages/square.jpg",
    options: [
      { text: "🟡", image: "../quizimages/circle.jpg" },
      { text: "🔲", image: "../quizimages/square.jpg" },
      { text: "🔻", image: "../quizimages/triangle.jpg" },
    ],
    // options: [{ text: "🟡" }, { text: "🔲" }, { text: "🔻" }],
    answer: "🔲",
  },
  {
    question: {
      en: "Which color is the sky?",
      hi: "आसमान का रंग कौन सा है?",
      gu: "આકાશ કયા રંગનું છે?",
      mr: "आकाश कोणत्या रंगाचे आहे?",
      te: "ఆకాశం ఏ రంగులో ఉంటుంది?",
      bn: "আকাশের রং কী?",
      ta: "வானத்தின் நிறம் என்ன?",
    },image: "../quizimages/blue.jpg",

    options: [
      { text: "🔵", image: "../quizimages/blue.jpg" },
      { text: "🟥", image: "../quizimages/red.jpg" },
      { text: "🟢", image: "../quizimages/green.jpg" },
    ],
    // options: [{ text: "🔵" }, { text: "🟥" }, { text: "🟢" }],
    answer: "🔵",
  },
  {
    question: {
      en: "How many apples are there? 🍎🍎🍎",
      hi: "यहाँ कितने सेब हैं? 🍎🍎🍎",
      gu: "અહીં કેટલા સફરજન છે? 🍎🍎🍎",
      mr: "इथे किती सफरचंद आहेत? 🍎🍎🍎",
      te: "ఇక్కడ ఎంతమంది యాపిల్స్ ఉన్నాయి? 🍎🍎🍎",
      bn: "এখানে কতটি আপেল আছে? 🍎🍎🍎",
      ta: "இங்கு எத்தனை ஆப்பிள்கள் உள்ளன? 🍎🍎🍎",
    },image: "../quizimages/3apple.jpg",
    options: [
      { text: "1", image: "../quizimages/1apple.jpg" },
      { text: "3", image: "../quizimages/3apple.jpg" },
      { text: "6", image: "../quizimages/6apple.jpg" },
    ],
    // options: [{ text: "2" }, { text: "3" }, { text: "4" }],
    answer: "3",
  },
  {
    question: {
      en: "Which number comes after 5?",
      hi: "5 के बाद कौन सा संख्या आती है?",
      gu: "5 પછી કયું સંખ્યા આવે છે?",
      mr: "5 नंतर कोणता संख्या येतो?",
      te: "5 తర్వాత ఏ సంఖ్య వస్తుంది?",
      bn: "৫-এর পর কোন সংখ্যা আসে?",
      ta: "5க்குப் பிறகு எந்த எண் வரும்?",
    },image: "../quizimages/66.jpeg",

    options: [
      { text: "7", image: "../quizimages/7.jpg" },
      { text: "9", image: "../quizimages/9.jpg" },
      { text: "6", image: "../quizimages/66.jpeg" },
    ],
    // options: [{ text: "4" }, { text: "6" }, { text: "8" }],
    answer: "6",
  },
  {  
    question: {
      en: "Which picture shows the number 7?",
      hi: "कौन सी तस्वीर 7 संख्या दिखाती है?",
      gu: "કઈ તસ્વીરમાં 7 નંબર દર્શાવવામાં આવ્યો છે?",
      mr: "कोणत्या चित्रात 7 संख्या दिसते?",
      te: "ఏ చిత్రంలో 7 సంఖ్య చూపబడింది?",
      bn: "কোন ছবিটি 7 নম্বর দেখায়?",
      ta: "எந்த படத்தில் 7 எண் காட்டப்படுகிறது?",
    },image: "../quizimages/7.jpg",

    options: [
      { text: "5", image: "../quizimages/5.jpg" },
      { text: "7", image: "../quizimages/7.jpg" },
      { text: "9", image: "../quizimages/9.jpg" },
    ],
    // options: [{ text: "5️⃣" }, { text: "7️⃣" }, { text: "9️⃣" }],
    answer: "7",
  },  
  {
    question: {
      en: "How many fingers do you have on two hand?",
      hi: "एक हाथ में कितनी उंगलियां होती हैं?",
      gu: "એક હાથે કેટલી આંગળીઓ હોય છે?",
      mr: "एका हातात किती बोटे असतात?",
      te: "ఒక చేతిలో ఎంత మంది వేళ్లు ఉంటాయి?",
      bn: "এক হাতে কতটি আঙুল থাকে?",
      ta: "ஒரு கையில் எத்தனை விரல்கள் உள்ளன?",
    },image: "../quizimages/10f.jpg",
    options: [
      { text: "3", image: "../quizimages/3 f.jpg" },
      { text: "1", image: "../quizimages/1 f.jpg" },
      { text: "10", image: "../quizimages/10f.jpg" },
    ],
    // options: [{ text: "3" }, { text: "5" }, { text: "10" }],
    answer: "10",
  },
  {
    question: {
      en: "Which one is a banana? 🍌",
      hi: "इनमें से केला कौन सा है? 🍌",
      gu: "આમાંથી કયું કેળું છે? 🍌",
      mr: "यापैकी केळी कोणती आहे? 🍌",
      te: "ఇవిటిలో ఏది అరటి? 🍌",
      bn: "এগুলির মধ্যে কোনটি কলা? 🍌",
      ta: "இதில் எந்தது வாழைப்பழம்? 🍌",
    },image: "../quizimages/banana.jpg",
    options: [
      { text: "🍓", image: "../quizimages/strawberry.jpg" },
      { text: "🍌", image: "../quizimages/banana.jpg" },
      { text: "🍎", image: "../quizimages/apple.jpg" },
    ],
          // options: [{ text: "🍓" }, { text: "🍌" }, { text: "🍎" }],
    answer: "🍌",
  },

  {
    question: {
      en: "Which fruit has tiny seeds outside?",
      hi: "कौन से फल के बाहर छोटे बीज होते हैं?",
      gu: "કયા ફળના બહાર નાના બીજ હોય છે?",
      mr: "कोणत्या फळाच्या बाहेर लहान बिया असतात?",
      te: "ఏ పండుకు బయట చిన్న గింజలు ఉంటాయి?",
      bn: "কোন ফলে বাইরে ছোট ছোট বীজ থাকে?",
      ta: "எந்த பழத்தின் வெளிப்புறம் சிறிய விதைகள் கொண்டுள்ளது?",
    },image: "../quizimages/strawberry.jpg",
    options: [
      { text: "🍉", image: "../quizimages/watermelon.jpg" },
      { text: "🍓", image: "../quizimages/strawberry.jpg" },
      { text: "🍍", image: "../quizimages/pineapple.jpg" },
    ],
    // options: [{ text: "🍉" }, { text: "🍓" }, { text: "🍍" }],
    answer: "🍓",
  },
  {
    question: {
      en: "Which fruit is the biggest?",
      hi: "सबसे बड़ा फल कौन सा है?",
      gu: "સૌથી મોટું ફળ કયું છે?",
      mr: "सर्वात मोठे फळ कोणते आहे?",
      te: "అత్యంత పెద్ద పండు ఏది?",
      bn: "সবচেয়ে বড় ফল কোনটি?",
      ta: "எந்த பழம் மிகப்பெரியது?",
    },image:"../quizimages/watermelon.jpg",
    options: [
      { text: "🍒", image: "../quizimages/cherry.jpg" },
      { text: "🍉", image: "../quizimages/watermelon.jpg" },
      { text: "🍇", image: "../quizimages/grapes.jpg" },
    ],
    // options: [{ text: "🍒" }, { text: "🍉" }, { text: "🍇" }],
    answer:"🍉",
  },
  {
    question: {
      en: "Which fruit grows in a bunch?",
      hi: "कौन सा फल गुच्छों में उगता है?",
      gu: "કયું ફળ સમૂહમાં ઉગે છે?",
      mr: "कोणते फळ गुच्छात वाढते?",
      te: "ఏ పండు గుత్తిలో పెరుగుతుంది?",
      bn: "কোন ফল গুচ্ছ আকারে জন্মায়?",
      ta: "எந்த பழம் கொத்தாக வளரும்?",
    },image: "../quizimages/grapes.jpg",
     
    options: [
      { text: "🍊", image: "../quizimages/orange.jpg" },
      { text: "🍎", image: "../quizimages/apple.jpg" },
      { text: "🍇", image: "../quizimages/grapes.jpg" },
    ],

    // options: [{ text: "🍇" }, { text: "🍎" }, { text: "🍊" }],
    answer: "🍇",
  },
  {
    question: {
      en: "Which vegetable is green?",
      hi: "कौन सी सब्जी हरी होती है?",
      gu: "કઈ શાકભાજી લીલી હોય છે?",
      mr: "कोणती भाजी हिरवी असते?",
      te: "ఏ కూరగాయ ఆకుపచ్చగా ఉంటుంది?",
      bn: "কোন সবজি সবুজ?",
      ta: "எந்த காய்கறி பச்சையாக இருக்கும்?",
    },image: "../quizimages/brocoli.jpg",

    options: [
      { text: "🥦", image: "../quizimages/brocoli.jpg" },
      { text: "🥕", image: "../quizimages/carrot.jpg" },
      { text: "🍆", image: "../quizimages/brinjal.jpg" },
    ],
    // options: [{ text: "🍆" }, { text: "🥦" }, { text: "🥕" }],
    answer: "🥦",
  },
  {
    question: {
      en: "Which vegetable is round and red?",
      hi: "कौन सी सब्जी गोल और लाल होती है?",
      gu: "કઈ શાકભાજી ગોળ અને લાલ હોય છે?",
      mr: "कोणती भाजी गोल आणि लाल असते?",
      te: "ఏ కూరగాయ గుండ్రంగా మరియు ఎర్రగా ఉంటుంది?",
      bn: "কোন সবজি গোল এবং লাল?",
      ta: "எந்த காய்கறி வட்டமாகவும் சிவப்பாகவும் இருக்கும்?",
    },image: "../quizimages/tomato.jpg",

    options: [
      { text: "🍅", image: "../quizimages/tomato.jpg" },
      { text: "🌽", image: "../quizimages/corn.jpg" },
      { text: "🥬", image: "../quizimages/spinach.jpg" },
    ],
    // options: [{ text: "🌽" }, { text: "🍅" }, { text: "🥬" }],
    answer: "🍅",
  },
  {
    question: {
      en: "Which vegetable looks like a tree?",
      hi: "कौन सी सब्जी पेड़ जैसी दिखती है?",
      gu: "કઈ શાકભાજી વૃક્ષ જેવી લાગે છે?",
      mr: "कोणती भाजी झाडासारखी दिसते?",
      te: "ఏ కూరగాయ చెట్టు లాగా కనిపిస్తుంది?",
      bn: "কোন সবজি গাছের মতো দেখতে?",
      ta: "எந்த காய்கறி மரம் போல தோன்றுகிறது?",
    },image: "../quizimages/brocoli.jpg",

     options: [
      { text: "🥦", image: "../quizimages/brocoli.jpg" },
      { text: "🥕", image: "../quizimages/carrot.jpg" },
      { text: "🍆", image: "../quizimages/brinjal.jpg" },
    ],
//     options: [{ text: "🥕" }, { text: "🥦" }, { text: "🌽" }],
    answer: "🥦",
  },
  {
    question: {
      en: "Which color is a lemon?",
      hi: "नींबू किस रंग का होता है?",
      gu: "લીંબુ ક્યા રંગનું હોય છે?",
      mr: "लिंबू कोणत्या रंगाचे असते?",
      te: "నిమ్మకాయ ఏ రంగులో ఉంటుంది?",
      bn: "লেবুর রং কি?",
      ta: "எலுமிச்சை எந்த நிறத்தில் இருக்கும்?",
    },image: "../quizimages/yellow circle.jpg",

options: [
      { text: "🟡", image: "../quizimages/yellow circle.jpg" },
      { text: "🔴", image: "../quizimages/red circle.jpg" },
      { text: "🔵", image: "../quizimages/blue circle.jpg" },
    ],

    // options: [{ text: "🟡" }, { text: "🔴" }, { text: "🔵" }],
    answer: "🟡",
  },
];

// Function to get random 10 questions each session
const getRandomQuestions = () => {
  const shuffled = allQuestions.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 10);
};

const getStars = (score) => {
  if (score >= 9) return "⭐⭐⭐ Excellent!";
  if (score >= 6) return "⭐⭐ Good Job!";
  return "⭐ Keep Trying!";
};

function Quiz() {
  const { getToken } = useAuth();
  const [questions, setQuestions] = useState(getRandomQuestions());
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [message, setMessage] = useState("");
  const [showCorrect, setShowCorrect] = useState(false);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    speakText(questions[currentQuestion].question[selectedLanguage]);
  }, [currentQuestion, selectedLanguage]);

  const speakText = (text, onEnd) => {
    if (!window.speechSynthesis) { onEnd?.(); return; }
    try {
      window.speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = selectedLanguage;
      speech.rate = 0.9;
      if (onEnd) speech.onend = onEnd;
      window.speechSynthesis.speak(speech);
    } catch (error) {
      console.error("Speech error:", error);
      onEnd?.();
    }
  };

  const handleAnswer = (option) => {
    if (answered) return;
    setAnswered(true);
    const isCorrect = option.text === questions[currentQuestion].answer;
    if (isCorrect) {
      setScore(score + 1);
      setMessage("🎉 Great Job! 🎊");
      setShowCorrect(false);
    } else {
      setMessage(`❌ Correct Answer: ${questions[currentQuestion].answer}`);
      setShowCorrect(true);
    }
    const feedbackText = isCorrect ? "Great Job!" : `Correct Answer is ${questions[currentQuestion].answer}`;
    speakText(feedbackText, async () => {
      setMessage("");
      setShowCorrect(false);
      setAnswered(false);
      const nextQuestion = currentQuestion + 1;
      if (nextQuestion < questions.length) {
        setCurrentQuestion(nextQuestion);
      } else {
        setQuizFinished(true);
        // Save to quiz history
        const finalScore = score + (isCorrect ? 1 : 0);
        const newRecord = { 
          date: new Date().toISOString(), 
          score: finalScore, 
          total: questions.length 
        };
        const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
        history.unshift(newRecord);
        localStorage.setItem('quizHistory', JSON.stringify(history.slice(0, 10))); // keep last 10

        // Badge Logic for Perfect 10
        if (finalScore === questions.length) {
          const badges = JSON.parse(localStorage.getItem('badges') || '[]');
          if (!badges.includes('Perfect10')) {
            badges.push('Perfect10');
            localStorage.setItem('badges', JSON.stringify(badges));
          }
        }

        // Backend Sync
        try {
          const token = await getToken();
          if (token) {
            await progressAPI.save({
              activityType: 'quiz',
              score: finalScore,
              accuracy: Math.round((finalScore / questions.length) * 100)
            }, token);
          }
        } catch(err) {
          console.error("Failed to sync quiz progress:", err);
        }
      }
    });
  };

  const restartQuiz = () => {
    const newQuestions = getRandomQuestions();
    setQuestions(newQuestions);
    setCurrentQuestion(0);
    setScore(0);
    setQuizFinished(false);
    setMessage("");
    setShowCorrect(false);
    setAnswered(false);
    speakText(newQuestions[0].question[selectedLanguage]);
  };

  return (
    <div>
      <Navbar />
      <Menu />
      <div className="quiz-container">
        <Container className="text-center mt-4">
          <h2 className="quiz-heading">🐻 Fun Quiz 🎈</h2>
          {/* Language Selector */}
          <Dropdown className="mb-3">
            <Dropdown.Toggle className="language-dropdown">
              🌎 Choose Language
            </Dropdown.Toggle>
            <Dropdown.Menu>
              {Object.entries(languages).map(([langCode, langName]) => (
                <Dropdown.Item
                  key={langCode}
                  onClick={() => setSelectedLanguage(langCode)}
                >
                  {langName}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown>
          {!quizFinished ? (
            <Card className="p-4 mt-4 quiz-card">
              {/* Progress Bar */}
              <div className="progress-wrapper">
                <span className="progress-text">Question {currentQuestion + 1} / {questions.length}</span>
                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                  />
                </div>
              </div>
              <Image src={questions[currentQuestion].image} width="200" height="200" alt="Quiz" />
              <h4 className="mt-3">{questions[currentQuestion].question[selectedLanguage]}</h4>
              <div className="mt-3">
                {questions[currentQuestion].options.map((option, index) => (
                  <Button
                    key={index}
                    variant="light"
                    className="quiz-option"
                    onClick={() => handleAnswer(option)}
                    disabled={answered}
                  >
                    <Image src={option.image} width="100" height="100" alt={option.text} />
                  </Button>
                ))}
              </div>
              <h5 className={`message ${showCorrect ? "wrong" : ""}`}>{message}</h5>
            </Card>
          ) : (
            <Card className="p-4 mt-4 quiz-card">
              <h3>Quiz Completed! 🎉</h3>
              <div className="stars-display">{getStars(score)}</div>
              <h4>Your Score: {score} / 10</h4>
              <Button variant="warning" className="mt-3" onClick={restartQuiz}>
                Play Again 🔄
              </Button>
            </Card>
          )}
        </Container>
      </div>
    </div>
  );
}

export default Quiz;
