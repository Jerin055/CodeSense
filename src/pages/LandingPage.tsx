import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Code2 } from 'lucide-react';
import { Code, Lightbulb, Zap, LineChart, Award, TestTube } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Features data
const features = [
    { icon: Code, title: "Code Execution & Testing", description: "Run your code with comprehensive test cases and see real-time results." },
    { icon: Lightbulb, title: "Intelligent Feedback", description: "Get AI-powered suggestions to improve your code quality and efficiency." },
    { icon: Zap, title: "Optimization Insights", description: "Discover better approaches and algorithms to solve problems faster." },
    { icon: LineChart, title: "Complexity Graphs", description: "Visualize time and space complexity to understand your code's performance." },
    { icon: Award, title: "Gamified Scoring System", description: "Track your progress with personalized scores based on code quality." },
    { icon: TestTube, title: "Developer-Quality Test Cases", description: "Challenge yourself with professional-grade test cases and edge scenarios." }
];

// Why CodeSense points
const whyPoints = [
    { title: "Teaches Optimization", text: "Learn to identify and implement better algorithms and data structures." },
    { title: "Emphasizes Readability", text: "Develop habits for writing clean, understandable code that others can maintain." },
    { title: "Encourages Documentation", text: "Build the practice of proper commenting and code documentation." }
];

// Target Audience
const audiences = [
    { icon: "🎓", title: "Students", description: "Master coding fundamentals and prepare for technical interviews." },
    { icon: "👨‍💻", title: "Developers", description: "Sharpen your skills and learn optimization techniques." },
    { icon: "👩‍🏫", title: "Educators", description: "Teach best practices with automated feedback and scoring." },
    { icon: "🏆", title: "Hackathon Enthusiasts", description: "Write efficient code quickly under time constraints." }
];

const LandingPage = () => {
    const navigate = useNavigate();
    const handleGetStarted = () => navigate('/codesense');

    return (
        <div className="bg-background text-foreground font-sans">

            {/* Header */}
            <header className="w-full py-4 px-6 bg-card/80 backdrop-blur-lg sticky top-0 z-50 border-b border-border/50">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
                            <Code2 className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold">
                            <span className="text-blue-500">C</span>ode
                            <span className="text-blue-500">S</span>ense
                        </h1>
                    </div>
                    <Button
                        onClick={handleGetStarted}
                        className="gradient-primary hover:opacity-90 transition-opacity text-white px-4 py-2"
                    >
                        Get Started
                    </Button>
                </div>
            </header>

            {/* Hero Section */}
            <section className="min-h-screen flex flex-col justify-center items-center text-center px-6 py-32">
                <div className="w-24 h-24 rounded-lg bg-gradient-primary flex items-center justify-center mb-6 glow-primary">
                    <Code2 className="w-12 h-12 text-white" />
                </div>
                <h1 className="text-5xl md:text-6xl font-bold mb-4">
                    <span className="text-blue-500">C</span>ode
                    <span className="text-blue-500">S</span>ense
                </h1>
                <p className="text-lg md:text-2xl text-muted-foreground font-medium mb-10 max-w-2xl leading-relaxed">
                    Analyze, optimize, and enhance your code with real-time AI feedback and performance insights.
                </p>
                <Button
                    onClick={handleGetStarted}
                    className="gradient-primary hover:opacity-90 transition-opacity text-white px-8 py-4 text-lg font-semibold"
                >
                    Get Started
                </Button>
            </section>

            {/* Why CodeSense Section */}
            <section className="py-20 px-4 bg-card/30 backdrop-blur-lg">
                <div className="max-w-6xl mx-auto text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">
                        Why <span className="text-blue-500">C</span>ode
                        <span className="text-blue-500">S</span>ense?
                    </h2>
                    <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
                        CodeSense goes beyond traditional coding platforms by focusing on what truly matters in professional development: writing maintainable, efficient, and readable code.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {whyPoints.map((point, idx) => (
                            <div key={idx} className="p-6 bg-background/20 rounded-lg">
                                <h3 className="font-semibold text-xl mb-3">{point.title}</h3>
                                <p className="text-muted-foreground font-medium leading-relaxed">{point.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Target Audience Section */}
            <section className="py-20 px-4 bg-secondary/30">
                <div className="max-w-6xl mx-auto text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-12">
                        Who Is <span className="text-blue-500">C</span>ode
                        <span className="text-blue-500">S</span>ense For?
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {audiences.map((audience, idx) => (
                            <div key={idx} className="p-6 bg-card/20 rounded-lg hover:shadow-lg transition-shadow">
                                <div className="text-4xl mb-3">{audience.icon}</div>
                                <h3 className="font-semibold text-lg mb-2">{audience.title}</h3>
                                <p className="text-muted-foreground font-medium leading-relaxed">{audience.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4 bg-card/40">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Features</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, idx) => (
                            <Card key={idx} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="flex flex-col items-center">
                                    <feature.icon className="w-10 h-10 mb-2 text-primary" />
                                    <CardTitle className="text-center text-lg font-semibold">{feature.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-center font-medium leading-relaxed">{feature.description}</CardDescription>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-card/80 backdrop-blur-lg py-12 mt-12 border-t border-border/50">
                <div className="max-w-6xl mx-auto text-center space-y-4">
                    <h2 className="text-2xl font-bold">
                        <span className="text-blue-500">C</span>ode
                        <span className="text-blue-500">S</span>ense
                    </h2>
                    <p className="text-sm text-muted-foreground font-medium">Intelligent Code Analyzer and Optimizer</p>
                    <p className="text-sm text-muted-foreground font-medium">
                        Contact: <a href="mailto:info@codesense.dev" className="text-primary hover:underline">info@codesense.dev</a>
                    </p>
                    <p className="text-sm text-muted-foreground font-medium">
                        Support: <a href="mailto:support@codesense.dev" className="text-primary hover:underline">support@codesense.dev</a>
                    </p>
                    <p className="text-xs text-muted-foreground mt-4">© 2025 CodeSense. All rights reserved.</p>
                </div>
            </footer>

        </div>
    );
};

export default LandingPage;
