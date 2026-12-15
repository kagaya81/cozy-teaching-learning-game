import React, { useEffect, useState } from 'react';
import { FRIEND_COINS, pickFriendQuestion } from '../data/dailyJobs.js';
import { useGameStore } from '../state/useGameStore.js';
import { play } from '../utils/sfx.js';
import QuizCard, { QuizReward, withChoices } from './QuizCard.jsx';
import { AvatarHead } from './TopHud.jsx';
import { Coins, Sheet } from './ui.jsx';

/* Talking to the friend whose place this is: their message, then one question a day. */
export default function HostModal() {
  const friend = useGameStore((s) => (s.activeModal === 'host' ? s.visitState : null));
  return friend ? <HostDialog friend={friend} /> : null;
}

function HostDialog({ friend }) {
  const closeModal = useGameStore((s) => s.closeModal);
  const answerFriend = useGameStore((s) => s.answerFriend);
  const [status] = useState(() => useGameStore.getState().friendQuizStatus());
  const [question, setQuestion] = useState(null);
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  const correct = answered && picked === question.correctIndex;

  useEffect(() => play('talk'), []);

  const says = !question
    ? friend.note || 'Welcome to my place! Have a look around.'
    : !answered
    ? 'See if you know this one.'
    : correct
    ? 'Yes, you got it!'
    : 'Not quite. Pip will ask you this one again another day.';

  return (
    <Sheet
      label={`Talking to ${friend.studentName}`}
      onClose={closeModal}
      closeId="btn-close-host"
      width="max-w-[620px]"
      title={
        <span className="flex items-center gap-4">
          <AvatarHead avatar={friend.avatar} size={76} />
          <span className="min-w-0">
            <span className="block truncate text-lg font-semibold text-ink-soft">{friend.studentName}</span>
            <span role="status" className="block break-words text-[22px] leading-tight">{says}</span>
          </span>
        </span>
      }
    >
      <div className="overflow-y-auto px-5 pb-6 pt-2 sm:px-7 sm:pb-7">
        {question ? (
          <>
            <QuizCard
              question={question}
              picked={picked}
              onPick={(index) => {
                if (answered) return;
                setPicked(index);
                answerFriend(question.id, index === question.correctIndex);
              }}
            />
            {answered ? (
              <button id="btn-host-done" type="button" onClick={closeModal} className="btn btn-go mt-5">
                Back to the visit
              </button>
            ) : (
              <QuizReward coins={FRIEND_COINS} />
            )}
          </>
        ) : status === 'ready' ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button id="btn-host-question" type="button" onClick={() => setQuestion(withChoices(pickFriendQuestion(friend)))} className="btn btn-go">
              Ask me a question <Coins n={FRIEND_COINS} plus />
            </button>
            <button type="button" onClick={closeModal} className="btn btn-quiet">
              Keep looking around
            </button>
          </div>
        ) : (
          <>
            <p className="text-ink-soft">
              {status === 'asked'
                ? 'You’ve answered their question today. They’ll have another tomorrow.'
                : 'You’ve answered two friends today. Come back tomorrow for more.'}
            </p>
            <button type="button" onClick={closeModal} className="btn btn-quiet mt-4">
              Keep looking around
            </button>
          </>
        )}
      </div>
    </Sheet>
  );
}
