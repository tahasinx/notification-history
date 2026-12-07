import React from 'react';
import Svg, {Circle, Ellipse, Line, Path, Polygon} from 'react-native-svg';

type IsometricArtworkProps = {
  variant?: 'hero' | 'empty' | 'access';
  width?: number;
  height?: number;
};

const ink = '#303943';
const blue = '#4167F5';
const coral = '#F16A5B';

function IsometricArtwork({
  variant = 'hero',
  width = 190,
  height = 160,
}: IsometricArtworkProps): React.JSX.Element {
  const isSmall = variant !== 'hero';
  const notificationCount = variant === 'empty' ? 1 : 3;

  return (
    <Svg width={width} height={height} viewBox="0 0 200 170" fill="none">
      <Ellipse cx="103" cy="148" rx="61" ry="10" fill="#E9ECEF" />

      <Polygon
        points="44,112 102,80 162,111 103,145"
        fill="#F8F9FA"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d="M44 112v14l59 32v-13"
        fill="#E7EAED"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d="M103 145v13l59-33v-14"
        fill="#DDE2E6"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      <Path
        d="M70 94 118 68l34 18-48 27z"
        fill="#E9EDF0"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d="M104 113V99l48-27v14"
        fill="#DDE2E6"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d="M70 94v-14l34 19v14"
        fill="#F1F3F5"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {notificationCount > 1 && (
        <Path
          d="m66 75 47-27 35 19-48 27z"
          fill="#F7F8F9"
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {notificationCount > 2 && (
        <Path
          d="m73 58 45-26 28 16-46 27z"
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}

      <Path
        d="m89 52 28-16 17 10-28 16z"
        fill="#FFFFFF"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d="m108 62 8-5 8 5-8 5z"
        fill={blue}
        stroke={blue}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <Circle cx="132" cy="47" r="3" fill={coral} />

      {!isSmall && (
        <>
          <Path
            d="m41 76 8-5 8 5-8 5z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <Line
            x1="49"
            y1="76"
            x2="49"
            y2="93"
            stroke="#AAB1B8"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
          <Circle cx="158" cy="101" r="2.5" fill={blue} />
          <Path
            d="M157 39v9m-4.5-4.5h9"
            stroke="#9AA2AA"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <Circle cx="53" cy="129" r="2" fill={coral} />
        </>
      )}
    </Svg>
  );
}

export default IsometricArtwork;
