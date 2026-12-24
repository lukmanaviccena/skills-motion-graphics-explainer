import React from 'react';
import {Composition} from 'remotion';
import {Explainer} from './Explainer';
import {DURATION_SECONDS} from './timing';
import {frames, fps as FPS} from './settings.json';

if (DURATION_SECONDS > frames / FPS + 1 / FPS) throw Error('Durasi lebih pendek dari transkrip dan tailSeconds');
export const Root: React.FC = () => (
  <Composition
    id="TutorialExplainer"
    component={Explainer}
    durationInFrames={frames}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
