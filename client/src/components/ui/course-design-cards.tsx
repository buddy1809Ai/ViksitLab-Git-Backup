import React from 'react';

// Define the type for the card data
export interface CardData {
  id: number;
  colorClass: string; // 'green' | 'orange' | 'red' | 'blue'
  date: string;
  title: string;
  description: string;
  progressPercent: string;
  progressValue: string;
  imgSrc1?: string;
  imgAlt1?: string;
  imgSrc2?: string;
  imgAlt2?: string;
  countdownText: string;
}

// Define the props for the Card component
export interface CardProps {
  data: CardData;
  onClick?: () => void;
}

// 3-dot Ellipsis Icon
const EllipsisIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-slate-400 hover:text-white transition-colors cursor-pointer">
    <circle cx="12" cy="5" r="1.75" />
    <circle cx="12" cy="12" r="1.75" />
    <circle cx="12" cy="19" r="1.75" />
  </svg>
);

// Plus Icon
const AddIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-black">
    <path fillRule="evenodd" d="M12 3.75a.75.75 0 0 1 .75.75v6.75h6.75a.75.75 0 0 1 0 1.5h-6.75v6.75a.75.75 0 0 1-1.5 0v-6.75H4.5a.75.75 0 0 1 0-1.5h6.75V4.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" />
  </svg>
);

const Card: React.FC<CardProps> = ({ data, onClick }) => {
  const {
    colorClass,
    date,
    title,
    description,
    progressPercent,
    progressValue,
    imgSrc1,
    imgAlt1,
    imgSrc2,
    imgAlt2,
    countdownText,
  } = data;

  const colorStyles: Record<string, { bgStyle: string; progressColor: string; addBtnColor: string; glowColor: string }> = {
    green: {
      bgStyle: 'bg-gradient-to-br from-[#121b1b] via-[#10141b] to-[#0d0f14] [background:radial-gradient(circle_at_top_right,rgba(1,195,168,0.25)_0%,rgba(13,15,20,1)_65%)]',
      progressColor: 'bg-[#01c3a8] shadow-[0_0_12px_rgba(1,195,168,0.6)]',
      addBtnColor: 'bg-[#01c3a8]',
      glowColor: 'hover:border-[#01c3a8]/40',
    },
    orange: {
      bgStyle: 'bg-gradient-to-br from-[#1d1710] via-[#121115] to-[#0d0f14] [background:radial-gradient(circle_at_top_right,rgba(255,183,65,0.25)_0%,rgba(13,15,20,1)_65%)]',
      progressColor: 'bg-[#ffb741] shadow-[0_0_12px_rgba(255,183,65,0.6)]',
      addBtnColor: 'bg-[#ffb741]',
      glowColor: 'hover:border-[#ffb741]/40',
    },
    red: {
      bgStyle: 'bg-gradient-to-br from-[#1e1212] via-[#131014] to-[#0d0f14] [background:radial-gradient(circle_at_top_right,rgba(166,61,42,0.3)_0%,rgba(13,15,20,1)_65%)]',
      progressColor: 'bg-[#a63d2a] shadow-[0_0_12px_rgba(166,61,42,0.6)]',
      addBtnColor: 'bg-[#a63d2a]',
      glowColor: 'hover:border-[#a63d2a]/40',
    },
    blue: {
      bgStyle: 'bg-gradient-to-br from-[#101724] via-[#0f1118] to-[#0d0f14] [background:radial-gradient(circle_at_top_right,rgba(24,144,255,0.3)_0%,rgba(13,15,20,1)_65%)]',
      progressColor: 'bg-[#1890ff] shadow-[0_0_12px_rgba(24,144,255,0.6)]',
      addBtnColor: 'bg-[#1890ff]',
      glowColor: 'hover:border-[#1890ff]/40',
    },
  };

  const style = colorStyles[colorClass] || colorStyles.blue;
  const progressWidth = progressPercent || progressValue || '50%';

  return (
    <div
      onClick={onClick}
      className={`card ${colorClass} ${style.bgStyle} ${style.glowColor} relative rounded-[28px] p-6 border border-white/[0.08] shadow-[0_20px_45px_rgba(0,0,0,0.5)] flex flex-col justify-between min-h-[300px] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_25px_55px_rgba(0,0,0,0.7)] cursor-pointer group select-none`}
    >
      {/* Header */}
      <div className="card-header flex justify-between items-center text-slate-400 text-[0.8rem] font-medium">
        <div className="date">{date}</div>
        <EllipsisIcon />
      </div>

      {/* Body */}
      <div className="card-body flex flex-col items-center text-center my-3">
        <h3 className="text-2xl font-bold text-white tracking-tight mb-1.5 group-hover:text-slate-100 transition-colors">
          {title}
        </h3>
        <p className="text-sm text-slate-400 font-medium mb-6">{description}</p>
        
        {/* Progress Bar Container */}
        <div className="progress w-full text-left">
          <div className="text-xs font-semibold text-slate-300 mb-2">Progress</div>
          <div className="w-full h-1.5 bg-[#252830] rounded-full overflow-hidden">
            <div
              className={`progress-bar h-full rounded-full ${style.progressColor} transition-all duration-500`}
              style={{ width: progressWidth }}
            />
          </div>
          <div className="text-xs font-bold text-slate-300 text-right mt-2">
            {progressValue || progressPercent}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="card-footer flex justify-between items-center pt-2">
        {/* Avatars */}
        <ul className="flex items-center -space-x-2 list-none m-0 p-0">
          {imgSrc1 && (
            <li className="inline-block">
              <img
                src={imgSrc1}
                alt={imgAlt1 || 'user avatar'}
                className="w-7 h-7 rounded-full object-cover border-2 border-[#12141a] shadow-sm"
              />
            </li>
          )}
          {imgSrc2 && (
            <li className="inline-block">
              <img
                src={imgSrc2}
                alt={imgAlt2 || 'user avatar'}
                className="w-7 h-7 rounded-full object-cover border-2 border-[#12141a] shadow-sm"
              />
            </li>
          )}
          <li className="inline-block">
            <button
              onClick={(e) => { e.stopPropagation(); }}
              className={`btn-add w-7 h-7 rounded-full ${style.addBtnColor} border-2 border-[#12141a] flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer`}
            >
              <AddIcon />
            </button>
          </li>
        </ul>

        {/* Countdown pill */}
        <span className="btn-countdown text-[0.75rem] font-semibold text-slate-300 bg-[#21242d] hover:bg-[#282c37] border border-white/[0.04] px-4 py-1.5 rounded-full transition-colors shadow-inner">
          {countdownText}
        </span>
      </div>
    </div>
  );
};

export default Card;
