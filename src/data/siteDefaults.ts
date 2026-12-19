import type {
  ContactContent,
  HeroBannerContent,
  PortfolioVideo,
  SiteContentData,
  StudioContent,
} from '../types.ts';

export const BRAND_LOGO_URL = '/assets/aistudio/chAI_logo-s_4b18ebb2.png';

export const HERO_BG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrB_DlwJwUm-EwqPQPFyXSL3tkXsdw_kDq_XqypYrV7EwcXio0z2P2xtePPU68ySplLuojdDuSBMwrJ8RMeC7u6WvaGiKfrk3Jl90VsUyEcb1uIRUxqxZpOfsv6I_FW4oPP-x3W9cIH9yo3072pciikP7LuzE6YpU-sqh0E7JoteYpr9pOSteNTE9wTEmlllBuVNJLjpeEYLL08qiLcA71Ydi-NiHGl7qQR2XXr_PtQ3unp6_3-Oq-rqg08Y-0bg';

export const FALLBACK_THUMB_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCacHUvRuevMFIcz6mBP7qUvMWgzkT8tgTYVBjiSs18MrjJvxTxVEs7GSItiicYOLVXZHQmoIyu_OVIZ384C1JqfChRu1xp03IYiAM3Zv3oXTBm9JxRxUiLOMZZcOD75fCT7km0WVBCEWDQCvSNZzLTS_jycVFnEkRQCJUbDDwtdVTwIJc1uzrzX0PDFoZhF6VLARdnG1t1f6P0qh-rP_56cFjPf8acZoJ5NtLQuEi4hlnI2kjRTyF1PQ';

export const EXTERNAL_LINKS = {
  soomgo: 'https://soomgo.com/profile/users/17695825?from=my_info_preview',
  joakorea: 'http://www.joakorea.co.kr/',
  youtube: 'https://www.youtube.com/@joa_ani',
} as const;

export const DEFAULT_VIDEOS: PortfolioVideo[] = [
  {
    id: 'U9ZUWtdDu3w',
    url: 'https://youtu.be/U9ZUWtdDu3w',
    title: '모기기피제 의약외품 캠페인 광고 -식약처',
    category: 'Campaign',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrDvTvGNL1se2DYvaeyHw_Au-NlMUxs5JCnCghWdSsVBOTICpUyjnSFuAsDPxZiMWSto3nePp8_JIuQX8it8VdQw4A9rQL1dXaJkjul8aDQme3hpOoKh5KcY9p2DgwAUE7qIBb_EJhVWSK0oA_4FjaLmbVxAe14Zp9rR81kpfX9O-_SUr48CGoY29qmSSpirTCW_GxUpglcS9BXHw6Vz5-Q5vy13UMLncXw4wW0qYb-tqwwvV9OnIrYK5A',
    isShort: false,
  },
  {
    id: 'PBlOImGazN4',
    url: 'https://youtu.be/PBlOImGazN4',
    title: 'BC카드의 AI서비스 잇플소개 해외 공모전 출품작.',
    category: 'AI Brand Film',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrBLnnUhQbrs-hCAbDTF0Yq6TVTd-Lpo9pO_2DMhlbYJswX-AnLKG48nkB2nQobUC7eRr8nj0Ba5HBlRX1PTOLarEM_yozynhyM_91FD0ZsxdxgaTnfzrl6X-FSV8J-RstlDfdMyzaFpw-5EL6Vza790ugFz9PxgLZcCWYGCKV_VA3c1sZNbRm8xqxsOYnexdOmKzmLD332eZsMfDi1-_vkyGwF4VsrbMZteYwmZ45Uelocf0DtdwS5g',
    isShort: false,
  },
  {
    id: 'ubWfRifzBJs',
    url: 'https://youtu.be/ubWfRifzBJs',
    title: 'AI로 통째로 제작한 방한 보온 마스크 홈쇼핑 영상',
    category: 'AI Commercial',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrCX6f619bdh8ospT213V-15SmG1P1R2bZKtorntKdrbDik7GCM5ceKiV2QLxExrZpnQYj8DVEoreDj8u8CN1Wt5Kd_r8sNsTBoqUhbL9vuH8pzs54nT502eAENOO3NhLK0OMDa81oUpmMaloWyJTJUWdDlmHT6TeHWcMcgTMBYjIUAuTJoue42qAOX6x_3EZo1SWBTDFNDse2l21G_jcJQgdxzjFFfWkNWU0eEARP5snqfiXOUi97w1cg',
    isShort: false,
  },
  {
    id: '6XF_0UE0JfQ',
    url: 'https://youtu.be/6XF_0UE0JfQ',
    title: 'AI로 제작한 케이블 방송 네트워크 디자인 ishow',
    category: 'Broadcast Design',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrDqg1vTtkbv6mVPKTLV0CPK9511EFp2BBedQGGtdQxA_wFVKSa7uhqGp-RF4-hF91UNJjokwA0oU1vKo9OJMSoH4G8HOlxqL5mnyD5EO641sLG9mTTWEK7jOv24HgRyulZuVhBRlVYj-QpIfOfXGXhdwSo-_zf34430xLMz0CTb7axW3wozqTS_8jK_YXENYQjxonI_jWQXRbbpu1rEUqtk-AXco5m3DIdlwtHdX-iLcI7iPZE1NX4QyQ',
    isShort: false,
  },
  {
    id: 'imdb131X3Pk',
    url: 'https://youtu.be/imdb131X3Pk',
    title: '기업행사용 모션그래픽 타입',
    category: 'Motion Graphic',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrB0h67jhwqbOyH5-jnKN6V8BpXVA3Ra0MpMIUDoP-7xKAjt4MDjFDg-_AtBuG_eI03QOyE-NyNm_Mz8L3tLipyvuT9nfVmsCCih2ZCBxnwOVYoKdLsPNUVAiHAgJuaxysCeHCwkFfn09-L2oohwnISFiqox6aUegZfzB6TpV6XhjE9oQXWO38sS1bBOkpflSBj9U0lNs-907HCi8Q6n1gQG6qmkCbkbccZSg9VcX6JS0jBGoJX94pvaIw',
    isShort: false,
  },
  {
    id: '0XwbNM_809o',
    url: 'https://youtu.be/0XwbNM_809o',
    title: '유아용 손씻기 애니메이션',
    category: '3D Animation',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrBAy5lfpS1MiUhjbnMWDbGGH4JPWPmgJaRkGhkUMrha6jCrtMzAO5E704QHI1z0MJn2Rr0CeQVErd4GUqnis6I6kZ5VjhbpHs6KYAL9tcm29_J0l97MQawbIjAYoAQW4WCW0qOaurvfyKr9j9_vUvcRVzajfW_kq1snbpf8S16Kna_Mg6AVegqhFNfhl7S3FddtlKZu8xLq_Du-ETUCitEWa7TnBqpD5VyQACzJ1LM6-wjyJLdJs9_O',
    isShort: false,
  },
  {
    id: 'cKgCIiOKZts',
    url: 'https://youtu.be/cKgCIiOKZts',
    title: '방송사 네트워크 디자인 영상. AI제작.',
    category: 'Network Design',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrAkxBlB-t0nOd_kD_wrfXZdBUxRpM_BvrfrflcK5n23WWPtbaBufyfodE4BilZsjIbZ4FHqcXilbOlFDd4FI1hT6UpeWO-8_2xY9tBv049sy7rsxN3ThFAr4mtufFM-bdXdVG0fw2JNiFiLikHWOxnqbeUKxJcXt6UNm9d84B7HEp7aFOADmK7y6OCbktnlu1LBA3MzernZimecBV0LtZhF2Su8UrwlnAGjFJX8xXi4SycnH5VBUd82iA',
    isShort: false,
  },
  {
    id: 'GnBMZnM3fkE',
    url: 'https://youtu.be/GnBMZnM3fkE',
    title: '3D 애니메이션 스타일로 제작한 캠페인 홍보 뮤직비디오',
    category: '3D Music Video',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrDv8_2vFNf7oTJ9WzUWChSB8Wv2S9HTgxqO1ALr96unp6EL_PigVjS_RgJjbk3-I2Vc6YnjGGJPFMcx054cnSEqeomRvuF4PA8bdfIIy6qBxUe7oIg-_1nbXJO9r_s9IzHYQ_PEZAQPAJ_SLq_nvXIlWr-P6E4Kzx_D93cuIa2fIzydze-DHzaeQYPKP4NRxEZEI1ao17_FXTKsOu3XwM1S3vZNeZv_CMhV_f70n6bK69Axhfp4st60',
    isShort: false,
  },
  {
    id: 'e6T9ewetjJM',
    url: 'https://youtu.be/e6T9ewetjJM',
    title: '홈쇼핑 방송을 통째로 AI 제작. 풀버전 중 일부.',
    category: 'AI Homeshopping',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrB2SOgh4SQ95Y8D71QuaVst9mQxTJDRRHMVsGJ5x6GbH6S8b445vPZEEmxpuTDEG21Ls8Gt1MMILWzjp6FctTcXYSJW2Rke9QV5xcgn_d_dGIygYBjiaQrppyhxaP9hBfBX8Q9zn3sLk-2JEBMtg33xsTPJ3WhFn1i6VfBc51pwaEBeprPjpQYr1KMUw8HgcgWy03xM8t6qmgmFstsqvmiRqki4s--TS2_03-8Xq0WUEVSPFPIZctUk',
    isShort: false,
  },
  {
    id: 'NOziHt5qopc',
    url: 'https://youtu.be/NOziHt5qopc',
    title: 'AI활용 역사물 애니메이션, 해병대 7대전투사 제작 중 일부',
    category: 'AI History',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrBMx_BcquyZe6zx9OdH06FCUJFJ0Kpd0NlwsbZbhvvu1vzM-Z9VYpoLWibyr0ayDVbYlmhyTVsUTyCNRa2ytugZo7U3PgWC9Bsif3OdaWEJZbaJK0isp23rR2fXgMIJuz3icmVDz86_NW-mMKte-zE_PEe1p5DiUddJJWXKpxT7bVH6tXA8ejfY0ygb02Gi3lLWFHiB5dolOI-OuTwwc-1ZA_77ULTBBoxv06toc3SeqpEL5LdpH2sblA',
    isShort: false,
  },
  {
    id: 'Ad7nQIlc0yw',
    url: 'https://youtube.com/shorts/Ad7nQIlc0yw?feature=share',
    title: 'AI로 제작한 패션회사 숏폼광고',
    category: 'SHORTS',
    thumb:
      'https://lh3.googleusercontent.com/aida/ALJJyrCOTzL-wKVUnbATFjT-03wXubx4cqGsynE3fzPShsZ7dFvKukv9FLe7IS82BcaWQGmPhybzHrN_t0_yu3Su8BsGb3lF_gjEsJ09SgVCU_W4WE2y3wforVSGY15fQPjpEW00MHSvtodREqov1yiIqBxgl6UBV2K8v7etK8Zt__IVX8POlWYwAkSX3IFCmeq---26s2nsbqYbpN0-qc2yvmoUW4NDmJIx_jqXYRb8dE8PEALrHO0QsijFhw',
    isShort: true,
  },
];

export const DEFAULT_STUDIO_CONTENT: StudioContent = {
  headline:
    '20년 업계 최다 경력의 애니메이션 제작사가\n운영하는 AI전문 영상 제작 및 교육 스튜디오',
  description:
    '1천 편넘은 제작 경험은 AI영상제작시대를 준비하는 경험이 되어 많은 분들이 찾아 주고 계십니다.',
  stat1Val: '1,000+',
  stat2Val: '100+',
  stat3Val: '150+',
  stat4Val: '10%',
};

export const DEFAULT_CONTACT_CONTENT: ContactContent = {
  kicker: 'CONTACT & INQUIRY',
  headline: '프로젝트 제작 및 강의 문의',
  description: 'AI 영상 제작, 기업 및 기관 출강, 애니메이션 프로덕션 협업 문의를 빠르게 접수합니다.',
  email: 'joakorea21@naver.com',
  phone: '010 4020 5005',
};

export const DEFAULT_HERO_BANNER: HeroBannerContent = {
  kicker: 'AI Native Creator',
  headline: '차이나는 경험, 차근차근 교육 chAI Studio',
  highlightWords: '차이나는, 차근차근, AI',
  backgroundUrl: HERO_BG_URL,
};

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  videos: DEFAULT_VIDEOS,
  studio: DEFAULT_STUDIO_CONTENT,
  contact: DEFAULT_CONTACT_CONTENT,
  banner: DEFAULT_HERO_BANNER,
};

export function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}
