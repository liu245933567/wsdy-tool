import { useState } from 'react';
import { NoticeContent } from '@/biz-component/notice';
import { trpc } from '@/trpc';
import { Button, Card, CardBody } from '@heroui/react';
import { createFileRoute } from '@tanstack/react-router';
import { produce } from 'immer';
import { uniqueId } from 'lodash-es';

export const Route = createFileRoute('/about')({
  component: AboutComponent,
});

function AboutComponent() {
  const [list, setList] = useState<{ key: string; log: string }[]>([]);

  const fooMutation = trpc.demo.foo.useMutation({
    onSuccess(data) {
      console.log('data = ', data);
    },
  });

  const subscription = trpc.demo.randomNumber.useSubscription(undefined, {
    onData(event) {
      console.log(event);
      setList(
        produce((draft) => {
          draft.push({ key: uniqueId(), log: event.log });
        }),
      );
    },
    onError(err) {
      console.error('Subscription error:', err);
    },
  });
  return (
    <div className=" p-2 ">
      <div className="max-w-96 mx-auto">
      <NoticeContent />
      </div> 
      <div className="hidden">
        <Button
          onPress={() => {
            fooMutation.mutate();
          }}
        >
          About
        </Button>

        <Button
          onPress={() => {
            console.log('1');
          }}
        >
          asas{subscription.status}
        </Button>

        <div>
          {list.map((item) => {
            return <div key={item.key}>{item.log}</div>;
          })}
        </div>
      </div>
    </div>
  );
}
