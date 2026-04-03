import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

type Question = {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
};

const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    text: 'What does "AI" stand for?',
    options: ["Automated Intelligence", "Artificial Intelligence", "Advanced Integration", "Algorithmic Inference"],
    correctAnswer: 1,
    explanation: "AI stands for Artificial Intelligence — machines simulating human-like intelligence.",
  },
  {
    id: 2,
    text: "Which of the following is a Large Language Model?",
    options: ["TensorFlow", "PyTorch", "GPT-4", "Kubernetes"],
    correctAnswer: 2,
    explanation: "GPT-4 is OpenAI's Large Language Model. TensorFlow and PyTorch are ML frameworks.",
  },
  {
    id: 3,
    text: 'What is "machine learning"?',
    options: [
      "Teaching robots to walk",
      "A type of computer hardware",
      "Systems that learn from data without explicit programming",
      "Programming with machine code",
    ],
    correctAnswer: 2,
    explanation: "Machine learning systems improve automatically through experience, without being explicitly programmed for each task.",
  },
  {
    id: 4,
    text: "What is a neural network inspired by?",
    options: ["Computer circuits", "The human brain", "Mathematical proofs", "Database design"],
    correctAnswer: 1,
    explanation: "Neural networks are loosely inspired by the structure of biological neurons in the brain.",
  },
  {
    id: 5,
    text: 'What does "training" an AI model mean?',
    options: [
      "Installing software",
      "Running the model on queries",
      "Adjusting model parameters using data to improve predictions",
      "Writing code for the AI",
    ],
    correctAnswer: 2,
    explanation: "Training adjusts millions of parameters so the model learns patterns from labeled or unlabeled data.",
  },
  {
    id: 6,
    text: 'What is "overfitting" in machine learning?',
    options: [
      "Using too much compute",
      "When a model performs great on training data but poorly on new data",
      "Having too many users",
      "Training for too long",
    ],
    correctAnswer: 1,
    explanation: "Overfitting means the model memorized training data instead of generalizing — it fails on unseen examples.",
  },
  {
    id: 7,
    text: "Which company created ChatGPT?",
    options: ["Google", "Meta", "OpenAI", "Microsoft"],
    correctAnswer: 2,
    explanation: "ChatGPT was created by OpenAI, founded in 2015. Microsoft is a major investor but didn't create it.",
  },
  {
    id: 8,
    text: 'What is a "token" in the context of LLMs?',
    options: [
      "A cryptocurrency",
      "A unit of text (word or sub-word) the model processes",
      "An API key",
      "A user session",
    ],
    correctAnswer: 1,
    explanation: "Tokens are chunks of text — roughly 4 characters or 0.75 words on average in English.",
  },
  {
    id: 9,
    text: "What is Open Gradient?",
    options: [
      "An open-source gradient descent library",
      "A decentralized AI compute protocol enabling open access to AI infrastructure",
      "A graphics rendering engine",
      "A cloud storage service",
    ],
    correctAnswer: 1,
    explanation: "Open Gradient is building decentralized infrastructure so anyone can access AI compute, not just big tech.",
  },
  {
    id: 10,
    text: "What problem does Open Gradient aim to solve?",
    options: [
      "Slow internet speeds",
      "Centralized control of AI compute by a few large companies",
      "Lack of programming languages",
      "Data storage costs",
    ],
    correctAnswer: 1,
    explanation: "Today a handful of cloud providers control most AI compute — Open Gradient aims to democratize this.",
  },
  {
    id: 11,
    text: 'What does "decentralized" mean in the context of blockchain?',
    options: [
      "Running on a single powerful server",
      "Distributed across many nodes without a central authority",
      "Using encrypted passwords",
      "Faster than centralized systems",
    ],
    correctAnswer: 1,
    explanation: "Decentralization means no single entity controls the network — power and data are distributed.",
  },
  {
    id: 12,
    text: 'What is a "smart contract"?',
    options: [
      "A legal document signed digitally",
      "Self-executing code on a blockchain that runs when conditions are met",
      "An AI negotiation agent",
      "A payment agreement",
    ],
    correctAnswer: 1,
    explanation: "Smart contracts automatically execute when predefined conditions are met, with no intermediaries.",
  },
  {
    id: 13,
    text: "What does GPU stand for?",
    options: [
      "General Processing Unit",
      "Graphics Processing Unit",
      "Gradient Processing Utility",
      "Global Protocol Unit",
    ],
    correctAnswer: 1,
    explanation: "GPU = Graphics Processing Unit. Originally for rendering graphics, now essential for AI training.",
  },
  {
    id: 14,
    text: "Why are GPUs important for AI training?",
    options: [
      "They store more data than CPUs",
      "They are cheaper than CPUs",
      "They can perform many parallel computations simultaneously, ideal for neural networks",
      "They run at higher clock speeds",
    ],
    correctAnswer: 2,
    explanation: "Neural network training involves massive matrix multiplications — GPUs excel at parallel math operations.",
  },
  {
    id: 15,
    text: "What is the vision of open compute protocols like Open Gradient?",
    options: [
      "Replacing cloud services with local storage",
      "Creating a permissionless, open marketplace for AI compute resources",
      "Making AI proprietary",
      "Building faster CPUs",
    ],
    correctAnswer: 1,
    explanation: "Open compute protocols envision a world where anyone can contribute or access AI compute like an open market.",
  },
];

function Home() {
  const [step, setStep] = useState<"start" | "quiz" | "results">("start");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);

  const totalQuestions = QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];
  const isCorrect = selectedAnswer === currentQuestion?.correctAnswer;

  const handleStart = () => {
    setStep("quiz");
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setScore(0);
  };

  const handleAnswerSelect = (index: number) => {
    if (showFeedback) return;
    
    setSelectedAnswer(index);
    setShowFeedback(true);
    
    if (index === currentQuestion.correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      setStep("results");
    }
  };

  const getRatingMessage = (score: number) => {
    if (score === 15) return "AI & Open Compute Expert!";
    if (score >= 10) return "Great job! You really know your stuff.";
    if (score >= 5) return "Getting there! Keep learning about AI.";
    return "Time to brush up on your AI knowledge!";
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground font-sans overflow-hidden px-4 py-8">
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {step === "start" && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="text-center space-y-8"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center p-4 rounded-full bg-primary/10 mb-2">
                  <div className="w-16 h-16 rounded-full bg-gradient flex items-center justify-center shadow-lg shadow-primary/20">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                    </svg>
                  </div>
                </div>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gradient pb-2">
                  Gradient Quiz
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground font-medium max-w-md mx-auto">
                  Test your AI &amp; Open Gradient knowledge
                </p>
              </div>
              
              <Button 
                onClick={handleStart} 
                size="lg" 
                className="rounded-full px-10 py-6 text-lg font-bold shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:scale-105 bg-gradient text-white border-0"
              >
                Start Quiz
              </Button>
            </motion.div>
          )}

          {step === "quiz" && currentQuestion && (
            <motion.div
              key={`quiz-${currentQuestionIndex}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="space-y-3 mb-8">
                <div className="flex justify-between items-end text-sm font-medium text-muted-foreground">
                  <span className="uppercase tracking-wider">Question {currentQuestionIndex + 1} of {totalQuestions}</span>
                  <span>{Math.round(((currentQuestionIndex) / totalQuestions) * 100)}%</span>
                </div>
                <Progress value={((currentQuestionIndex) / totalQuestions) * 100} className="h-2 bg-secondary" indicatorClassName="bg-gradient" />
              </div>

              <div className="space-y-6">
                <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                  {currentQuestion.text}
                </h2>

                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrectAnswer = index === currentQuestion.correctAnswer;
                    
                    let cardClass = "border-border hover:border-primary/50 hover:bg-secondary cursor-pointer";
                    if (showFeedback) {
                      cardClass = "border-border opacity-50 cursor-default"; // default inactive state
                      if (isCorrectAnswer) {
                        cardClass = "border-green-500 bg-green-50 text-green-900 shadow-[0_0_15px_rgba(34,197,94,0.2)]";
                      } else if (isSelected && !isCorrectAnswer) {
                        cardClass = "border-red-500 bg-red-50 text-red-900";
                      }
                    } else if (isSelected) {
                      cardClass = "border-primary bg-primary/5";
                    }

                    return (
                      <Card 
                        key={index} 
                        className={`transition-all duration-300 ${cardClass}`}
                        onClick={() => handleAnswerSelect(index)}
                      >
                        <CardContent className="p-4 md:p-5 flex items-center justify-between">
                          <span className="font-medium text-base md:text-lg">{option}</span>
                          {showFeedback && isCorrectAnswer && <CheckCircle2 className="text-green-500 w-6 h-6 flex-shrink-0 ml-3" />}
                          {showFeedback && isSelected && !isCorrectAnswer && <XCircle className="text-red-500 w-6 h-6 flex-shrink-0 ml-3" />}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence>
                {showFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    className="mt-6 space-y-4"
                  >
                    <div className={`p-5 rounded-2xl border ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      <p className={`text-lg font-bold mb-2 ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                        {isCorrect ? "Correct!" : "Incorrect"}
                      </p>
                      <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                    
                    <Button 
                      onClick={handleNext} 
                      className="w-full rounded-xl py-6 text-lg font-bold bg-foreground text-background hover:bg-foreground/90 group"
                    >
                      {currentQuestionIndex < totalQuestions - 1 ? "Next Question" : "See Results"}
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="text-center space-y-8"
            >
              <div className="space-y-4">
                <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Quiz Complete</p>
                <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90 absolute inset-0">
                    <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary" />
                    <circle 
                      cx="96" cy="96" r="88" 
                      stroke="url(#gradient)" 
                      strokeWidth="8" 
                      fill="transparent" 
                      strokeDasharray={2 * Math.PI * 88} 
                      strokeDashoffset={2 * Math.PI * 88 * (1 - score / totalQuestions)}
                      className="transition-all duration-1000 ease-out" 
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="hsl(262, 83%, 58%)" />
                        <stop offset="100%" stopColor="hsl(220, 90%, 55%)" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="text-5xl font-black text-foreground">
                    {score}<span className="text-2xl text-muted-foreground">/{totalQuestions}</span>
                  </div>
                </div>
                <h2 className="text-3xl font-bold mt-6">{getRatingMessage(score)}</h2>
              </div>

              <div className="pt-4">
                <Button 
                  onClick={handleStart} 
                  variant="outline" 
                  size="lg" 
                  className="rounded-full px-8 py-6 text-lg font-bold border-2 hover:bg-secondary"
                >
                  Retake Quiz
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
