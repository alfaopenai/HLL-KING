import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function Snakes() {
  return (
    <div className="min-h-[100dvh] p-4 md:p-8 flex items-center justify-center safe-pb">
      <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl max-w-md w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white text-2xl flex items-center gap-2">
              <Gamepad2 className="w-6 h-6 text-green-400" />
              הנחשים שלי
            </CardTitle>
            <Link to={createPageUrl("Lobby")}>
              <Button variant="ghost" size="icon" className="text-white/70 hover:bg-white/10 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="text-center p-8">
          <h2 className="text-3xl font-bold text-white mb-4">בקרוב!</h2>
          <p className="text-white/70 mb-6">דף זה יציג את כל הנחשים שברשותך. הפיתוח בעיצומו!</p>
        </CardContent>
      </Card>
    </div>
  );
}
