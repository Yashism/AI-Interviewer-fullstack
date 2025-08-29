import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CircleUser, Menu, Package2, Search } from "lucide-react";
import { Clock, ChevronRight, Building, User } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/Dropdown-menu";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from 'next/router';
import "../styles/globals.css";

interface Interview {
  id: string;
  title: string;
  jobPosition?: string;
  companyName?: string;
  status: string;
  duration?: number;
  createdAt: string;
}

const PastInterviews = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isLoaded, userId } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !userId) {
      router.push("/sign-in");
    }
  }, [isLoaded, userId, router]);

  useEffect(() => {
    if (userId) {
      fetchInterviews();
    }
  }, [userId]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/get-interviews');
      
      if (!response.ok) {
        throw new Error('Failed to fetch interviews');
      }
      
      const data = await response.json();
      setInterviews(data.interviews || []);
    } catch (err) {
      console.error('Error fetching interviews:', err);
      setError('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isLoaded || !userId) {
    return <div>Loading...</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white bg-dot-pattern p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white bg-dot-pattern p-6">
      <div>
        <div className="flex items-center mb-8">
          <div className="text-xl absolute font-semibold text-gray-700">AI Interviewer</div>
          <h1 className="text-3xl font-bold text-black flex-grow text-center">Past Interviews</h1>
          <div className="flex items-center gap-4 lg:gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <CircleUser className="h-5 w-5" />
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Link href="/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Link href="/help">Support</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
        </div>

        {interviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {interviews.map((interview) => (
              <Link href={`/${interview.id}/feedback`} key={interview.id}>
                <Card className="bg-white border border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-bold text-black mb-2">{interview.title}</h2>
                    
                    {interview.jobPosition && (
                      <div className="flex items-center text-gray-600 mb-2">
                        <User className="mr-2 h-4 w-4" />
                        <span>{interview.jobPosition}</span>
                      </div>
                    )}
                    
                    {interview.companyName && (
                      <div className="flex items-center text-gray-600 mb-2">
                        <Building className="mr-2 h-4 w-4" />
                        <span>{interview.companyName}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center text-gray-600 mb-2">
                      <Clock className="mr-2 h-4 w-4" />
                      <span>{`${formatDate(interview.createdAt)} at ${formatTime(interview.createdAt)}`}</span>
                    </div>
                    
                    {interview.duration && (
                      <div className="text-sm text-gray-500 mb-4">
                        Duration: {interview.duration} minutes
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        interview.status === 'completed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {interview.status}
                      </span>
                      <ChevronRight className="h-6 w-6 text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="bg-white border border-gray-300 shadow-lg p-8 text-center">
            <Image
              src="/placeholder-logo.svg" // Replace with your actual logo path
              alt="Practice interviews"
              width={150}
              height={150}
              className="mx-auto mb-4"
            />
            <h2 className="text-2xl font-bold text-black mb-4">No interviews yet? No worries!</h2>
            <p className="text-gray-600 mb-6">Time to break the ice and practice those interview skills. Your future self will thank you!</p>
            <Button
              className="bg-black text-white border border-transparent hover:bg-white hover:text-black hover:border-black transition-all duration-300"
              onClick={() => router.push('/interview')}
            >
              Start a Practice Interview
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PastInterviews;