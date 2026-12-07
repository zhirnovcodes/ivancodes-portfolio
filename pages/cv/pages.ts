// Written by scripts/make-cv.py: do not edit.
export interface CvLink { url: string; x: number; y: number; w: number; h: number }
export interface CvPage { file: string; width: number; height: number; links: readonly CvLink[] }
export const PDF = '/cv/Ivan-Zhirnov-CV.pdf';
export const PAGES: readonly CvPage[] = [
  {
    "file": "page-1.webp",
    "width": 1280,
    "height": 1811,
    "links": [
      {
        "url": "https://zhirnovcodes.github.io/IvanCodesPortfolio/index.html",
        "x": 0.8892,
        "y": 0.0576,
        "w": 0.0536,
        "h": 0.0143
      },
      {
        "url": "https://zhirnovcodes.github.io/IvanCodesPortfolio/index.html",
        "x": 0.2801,
        "y": 0.0844,
        "w": 0.0506,
        "h": 0.0121
      },
      {
        "url": "https://github.com/zhirnovcodes",
        "x": 0.3473,
        "y": 0.0844,
        "w": 0.041,
        "h": 0.0121
      },
      {
        "url": "https://www.linkedin.com/in/ivan-zhirnov-664879180/",
        "x": 0.4047,
        "y": 0.0844,
        "w": 0.049,
        "h": 0.0121
      },
      {
        "url": "https://www.youtube.com/@IvanCodesSoCanYou",
        "x": 0.4702,
        "y": 0.0844,
        "w": 0.0511,
        "h": 0.0121
      }
    ]
  }
];
