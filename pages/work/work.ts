import { TOPICS, type Topic } from './projects.ts';

const main = document.querySelector<HTMLElement>('main')!;
const strip = main.querySelector<HTMLElement>('.projects')!;

for (const cat of TOPICS[main.dataset.topic as Topic]) {
  const group = document.createElement('section');
  group.className = 'category';
  const title = document.createElement('h2');
  title.textContent = cat.name;
  const list = document.createElement('ul');
  for (const name of cat.projects) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    const face = document.createElement('span');
    face.className = 'face';
    face.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = name;
    btn.append(face, label);
    li.append(btn);
    list.append(li);
  }
  group.append(title, list);
  strip.append(group);
}
