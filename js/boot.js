/* الآيفون يحتاج ملف تعريف ثاني (scope: /) عشان «مصاريفي» ينفتح داخل نفس الأيقونة. لازم يتبدل قبل ما يضيفه للشاشة. */
if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) document.querySelector('link[rel=manifest]').href = 'manifest-ios.webmanifest';
