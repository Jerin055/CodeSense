import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Code2, 
  Zap, 
  Lightbulb, 
  LineChart, 
  Award, 
  TestTube,
  ArrowRight,
  Sparkles,
  Terminal,
  BarChart3,
  MessageSquare,
  CheckCircle2,
  Github,
  Twitter,
  Linkedin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem, slideUpVariants } from '@/lib/animations.ts';

// Features data

const features = [
  { 
    icon: Terminal, 
    title: 'Code Execution & Testing', 
    description: 'Run your code with comprehensive test cases and see real-time results with detailed performance metrics.',
    color: 'blue'
  },
  { 
    icon: MessageSquare, 
    title: 'Intelligent Feedback', 
    description: 'Get AI-powered suggestions to improve your code quality, efficiency, and readability.',
    color: 'violet'
  },
  { 
    icon: Zap, 
    title: 'Optimization Insights', 
    description: 'Discover better approaches and algorithms to solve problems faster and more efficiently.',
    color: 'amber'
  },
  { 
    icon: BarChart3, 
    title: 'Complexity Analysis', 
    description: 'Visualize time and space complexity with interactive charts and performance comparisons.',
    color: 'green'
  },
  { 
    icon: Award, 
    title: 'Gamified Scoring', 
    description: 'Track your progress with personalized scores based on code quality and optimization.',
    color: 'pink'
  },
  { 
    icon: TestTube, 
    title: 'Professional Test Cases', 
    description: 'Challenge yourself with developer-grade test cases covering edge scenarios.',
    color: 'cyan'
  }
];


// Why CodeSense points
const whyPoints = [
  { 
    title: 'Teaches Optimization', 
    text: 'Learn to identify and implement better algorithms and data structures for real-world performance.',
    icon: Zap
  },
  { 
    title: 'Emphasizes Readability', 
    text: 'Develop habits for writing clean, understandable code that others can maintain and collaborate on.',
    icon: Code2
  },
  { 
    title: 'Encourages Best Practices', 
    text: 'Build the practice of proper commenting, documentation, and following industry standards.',
    icon: CheckCircle2
  }
];

// Target Audience
const audiences = [
  { icon: '🎓', title: 'Students', description: 'Master coding fundamentals and prepare for technical interviews with confidence.' },
  { icon: '👨‍💻', title: 'Developers', description: 'Sharpen your skills and learn advanced optimization techniques.' },
  { icon: '👩‍🏫', title: 'Educators', description: 'Teach best practices with automated feedback and comprehensive scoring.' },
  { icon: '🏆', title: 'Competitors', description: 'Write efficient code quickly under time constraints for hackathons and contests.' }
];



// Stats
const stats = [
  { value: '50K+', label: 'Code Analyses' },
  { value: '10K+', label: 'Active Users' },
  { value: '99.9%', label: 'Uptime' },
  { value: '<100ms', label: 'Response Time' }
];

const LandingPage = () => {
  const navigate = useNavigate();
  const handleGetStarted = () => navigate('/codesense');

  return (
    <div className="min-h-screen bg-background bg-grid bg-noise overflow-hidden">

\

      {/* Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/30"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-glow-blue">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">
                <span className="text-blue-400">Code</span>
                <span className="text-violet-400">Sense</span>
              </span>
            </motion.div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#why" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Why Us</a>
              <a href="#audience" className="text-sm text-muted-foreground hover:text-foreground transition-colors">For Who</a>
            </nav>

            {/* CTA */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-blue-500 to-violet-600 text-white hover:from-blue-600 hover:to-violet-700 shadow-glow-blue"
              >
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-blue-500/10 via-violet-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto text-center relative">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {/* Badge */}
            <motion.div variants={staggerItem}>
              <Badge 
                variant="outline" 
                className="mb-6 px-4 py-1.5 border-blue-500/30 bg-blue-500/10 text-blue-300"
              >
                <Sparkles className="w-3.5 h-3.5 mr-2" />
                AI-Powered Code Analysis
              </Badge>
            </motion.div>

            {/* Title */}
            <motion.h1 
              variants={staggerItem}
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
            >
              Master the Art of
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
                Efficient Coding
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p 
              variants={staggerItem}
              className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Analyze, optimize, and enhance your code with real-time AI feedback, 
              performance insights, and professional-grade testing.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              variants={staggerItem}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  onClick={handleGetStarted}
                  className="bg-gradient-to-r from-blue-500 to-violet-600 text-white hover:from-blue-600 hover:to-violet-700 shadow-glow-blue px-8"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  Start Coding Now
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border/50 hover:bg-muted/50"
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Learn More
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            </motion.div>

            {/* Stats */}
            <motion.div 
              variants={staggerItem}
              className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {stats.map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                >
                  <div className="text-3xl md:text-4xl font-bold text-gradient mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={staggerItem} className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to
              <span className="text-gradient"> Write Better Code</span>
            </motion.h2>
            <motion.p variants={staggerItem} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools and insights to help you write efficient, clean, and optimized code.
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
          >
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                variants={staggerItem}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className={cn(
                  'glass-card-hover p-6 h-full',
                  'border-t-2',
                  feature.color === 'blue' && 'border-t-blue-500',
                  feature.color === 'violet' && 'border-t-violet-500',
                  feature.color === 'amber' && 'border-t-amber-500',
                  feature.color === 'green' && 'border-t-green-500',
                  feature.color === 'pink' && 'border-t-pink-500',
                  feature.color === 'cyan' && 'border-t-cyan-500',
                )}>
                  <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                    feature.color === 'blue' && 'bg-blue-500/10 text-blue-400',
                    feature.color === 'violet' && 'bg-violet-500/10 text-violet-400',
                    feature.color === 'amber' && 'bg-amber-500/10 text-amber-400',
                    feature.color === 'green' && 'bg-green-500/10 text-green-400',
                    feature.color === 'pink' && 'bg-pink-500/10 text-pink-400',
                    feature.color === 'cyan' && 'bg-cyan-500/10 text-cyan-400',
                  )}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why CodeSense Section */}
      <section id="why" className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/5 to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={staggerItem} className="text-3xl md:text-4xl font-bold mb-4">
              Why <span className="text-gradient">CodeSense</span>?
            </motion.h2>
            <motion.p variants={staggerItem} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We go beyond traditional coding platforms by focusing on what truly matters in professional development.
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
          >
            {whyPoints.map((point, idx) => (
              <motion.div
                key={idx}
                variants={staggerItem}
                className="glass-card p-8 text-center card-lift"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 flex items-center justify-center mx-auto mb-6">
                  <point.icon className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{point.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {point.text}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Target Audience Section */}
      <section id="audience" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={staggerItem} className="text-3xl md:text-4xl font-bold mb-4">
              Built for <span className="text-gradient">Everyone</span>
            </motion.h2>
            <motion.p variants={staggerItem} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you are a student, professional, or educator, CodeSense has something for you.
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
          >
            {audiences.map((audience, idx) => (
              <motion.div
                key={idx}
                variants={staggerItem}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="glass-card p-6 text-center card-lift"
              >
                <div className="text-5xl mb-4">{audience.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{audience.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {audience.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-radial from-blue-500/10 via-transparent to-transparent pointer-events-none" />
        
        <motion.div 
          className="max-w-4xl mx-auto text-center relative"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <motion.div variants={staggerItem}>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Write
              <span className="text-gradient"> Better Code?</span>
            </h2>
          </motion.div>
          
          <motion.p 
            variants={staggerItem}
            className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
          >
            Join thousands of developers who are improving their coding skills with CodeSense.
          </motion.p>
          
          <motion.div variants={staggerItem}>
            <motion.div 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }}
              className="inline-block"
            >
              <Button
                size="lg"
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-blue-500 to-violet-600 text-white hover:from-blue-600 hover:to-violet-700 shadow-glow-blue px-10 py-6 text-lg"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Get Started for Free
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold">
                <span className="text-blue-400">Code</span>
                <span className="text-violet-400">Sense</span>
              </span>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <a href="#" className="hover:text-foreground transition-colors">Contact</a>
            </div>

            {/* Social */}
            <div className="flex items-center gap-4">
              <motion.a 
                href="#" 
                className="p-2 rounded-lg bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Github className="w-4 h-4" />
              </motion.a>
              <motion.a 
                href="#" 
                className="p-2 rounded-lg bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Twitter className="w-4 h-4" />
              </motion.a>
              <motion.a 
                href="#" 
                className="p-2 rounded-lg bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Linkedin className="w-4 h-4" />
              </motion.a>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-border/20 text-center text-sm text-muted-foreground">
            © 2025 CodeSense. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;