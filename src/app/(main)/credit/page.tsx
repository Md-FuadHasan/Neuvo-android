
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Bot, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { getCreditScoreAdvice } from './actions';
import { CircularProgress } from '@/components/dashboard/circular-progress';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDataCache } from '@/hooks/use-data-cache';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type AdviceTip = {
    title: string;
    content: string;
};

type State = {
    message: string;
    data: { 
        analysis: string;
        tips: AdviceTip[];
    } | null
}

const calculateCreditScore = (transactions: any[], loans: any[], savingsGoals: any[]): number => {
    if (transactions.length === 0 && loans.length === 0) return 580; // Default fair score for new users

    const totalIncome = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
    
    const paidLoans = loans.filter(l => l.status === 'Paid').length;
    const unpaidLoans = loans.filter(l => l.status === 'Unpaid').length;
    
    const totalSavings = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);

    let score = 300;

    // Points for income/expense ratio
    const debtToIncomeRatio = totalIncome > 0 ? totalExpenses / totalIncome : 1;
    if (debtToIncomeRatio < 0.3) score += 150;
    else if (debtToIncomeRatio < 0.5) score += 100;
    else if (debtToIncomeRatio < 0.7) score += 50;

    // Points for loan repayment history
    const loanRepaymentRatio = loans.length > 0 ? paidLoans / loans.length : 1;
    if (loanRepaymentRatio >= 0.9) score += 150;
    else if (loanRepaymentRatio >= 0.7) score += 100;
    else if (loanRepaymentRatio >= 0.5) score += 50;
    score -= unpaidLoans * 10; // Penalty for unpaid loans

    // Points for savings
    if (totalSavings > totalIncome * 0.2) score += 100;
    else if (totalSavings > totalIncome * 0.1) score += 50;

    // Points for financial history length
    if(transactions.length > 20) score += 50;
    if(transactions.length > 50) score += 50;

    // Normalize score to be between 300 and 850
    return Math.max(300, Math.min(850, Math.round(score)));
};


export default function CreditPage() {
    const { transactions, loans, savingsGoals, loading: dataLoading } = useDataCache();
    const { toast } = useToast();
    const [state, setState] = useState<State>({ message: "", data: null });
    const [isPending, setIsPending] = useState(true);
    const [animatedScore, setAnimatedScore] = useState(300);

    const creditScore = useMemo(() => calculateCreditScore(transactions, loans, savingsGoals), [transactions, loans, savingsGoals]);

    useEffect(() => {
        if (!dataLoading && creditScore) {
            const animationDuration = 1500; // 1.5 seconds
            const startScore = 300;
            const endScore = creditScore;
            let startTime: number | null = null;

            const animate = (currentTime: number) => {
                if (!startTime) startTime = currentTime;
                const progress = Math.min((currentTime - startTime) / animationDuration, 1);
                const currentAnimatedScore = Math.floor(progress * (endScore - startScore) + startScore);
                setAnimatedScore(currentAnimatedScore);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        }
    }, [creditScore, dataLoading]);

    useEffect(() => {
        if (!dataLoading) {
            const fetchAdvice = async () => {
                setIsPending(true);
                const result = await getCreditScoreAdvice(creditScore);
                if (result.message !== 'success') {
                    toast({
                        title: "Error",
                        description: result.message,
                        variant: "destructive",
                    });
                }
                setState(result as State);
                setIsPending(false);
            };
            fetchAdvice();
        }
    }, [creditScore, dataLoading, toast]);


    const scoreTier = useMemo(() => {
        if (creditScore >= 800) return { label: 'Excellent', color: 'text-green-500' };
        if (creditScore >= 740) return { label: 'Very Good', color: 'text-green-400' };
        if (creditScore >= 670) return { label: 'Good', color: 'text-yellow-500' };
        if (creditScore >= 580) return { label: 'Fair', color: 'text-orange-500' };
        return { label: 'Poor', color: 'text-red-500' };
    }, [creditScore]);
    
    const isLoading = dataLoading || isPending;

    return (
        <div className="space-y-6 flex flex-col h-full">
            <header>
                <h1 className="text-3xl font-bold">Credit Score</h1>
                <p className="text-muted-foreground">
                    Understand your credit score and get tips to improve it.
                </p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
                <Card className="lg:col-span-1 bg-background shadow-neumorphic flex flex-col">
                    <CardHeader className="items-center text-center">
                        <CardTitle>Your Credit Score</CardTitle>
                        <CardDescription>Based on our latest analysis.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center gap-4">
                        {dataLoading ? (
                            <div className="flex flex-col items-center gap-4">
                                <Skeleton className="w-48 h-48 rounded-full" />
                                <Skeleton className="h-8 w-32" />
                            </div>
                        ) : (
                            <>
                                <CircularProgress progress={(animatedScore / 850) * 100} score={animatedScore} />
                                <div className={`text-2xl font-bold ${scoreTier.color}`}>{scoreTier.label}</div>
                            </>
                        )}
                    </CardContent>
                    <CardFooter className='flex-col gap-4 text-center'>
                         {state.data && !isLoading && (
                            <p className="text-sm text-muted-foreground">
                                {state.data.analysis}
                            </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                            This is an estimate based on your app data. Your actual score may vary.
                        </p>
                    </CardFooter>
                </Card>

                <Card className="lg:col-span-2 bg-background flex flex-col shadow-neumorphic">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <Lightbulb className="text-yellow-400" /> AI Credit Coach
                        </CardTitle>
                        <CardDescription>
                            Personalized tips to boost your credit score.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 p-4 overflow-hidden">
                      <ScrollArea className="h-full pr-4">
                        {isLoading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        ) : state.data && state.data.tips.length > 0 ? (
                             <Accordion type="single" collapsible className="w-full">
                                {state.data.tips.map((tip, index) => (
                                    <AccordionItem value={`item-${index}`} key={index}>
                                        <AccordionTrigger>{tip.title}</AccordionTrigger>
                                        <AccordionContent className="text-muted-foreground">
                                            {tip.content}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                               <Bot className="h-10 w-10" />
                               <p className="mt-4">Could not generate advice at this time.</p>
                            </div>
                        )}
                       </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
