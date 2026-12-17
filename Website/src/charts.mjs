
import {escapeHtml as h} from './markup.mjs';

const bounds = {left:61, right:579, top:24, bottom:224};
const chartSize = {width:600,height:285};
const plotWidth = bounds.right - bounds.left;
const plotHeight = bounds.bottom - bounds.top;
const ordinate = (value, max) => bounds.bottom - value / max * plotHeight;

function chart(id, title, description, content, height = chartSize.height) {
  return '<svg class="ml-plot" role="img" aria-labelledby="' + id + '-title ' + id + '-desc" viewBox="0 0 ' +
    chartSize.width + ' ' + height + '"><title id="' + id + '-title">' + h(title) +
    '</title><desc id="' + id + '-desc">' + h(description) + '</desc>' + content + '</svg>';
}
const text = (x,y,value,anchor = 'middle') =>
  '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + h(value) + '</text>';
const path = (points, className) => '<polyline class="' + className + '" points="' + points.map(p => p.join(',')).join(' ') + '"></polyline>';
const dot = (x,y,r,className) => '<circle class="' + className + '" cx="' + x + '" cy="' + y + '" r="' + r + '"></circle>';
function rect(x, y, width, height, className, opacity = 1) {
  return '<rect class="' + className + '" x="' + x + '" y="' + y + '" width="' + width + '" height="' + height +
    '" rx="3" opacity="' + opacity + '"></rect>';
}
function axes(max, step, xTicks, xLabel, yLabel, suffix = '') {
  const horizontal = Array.from({length:Math.floor(max / step) + 1}, (_,index) => {
    const value = index * step;
    const y = ordinate(value,max);
    return '<path d="M' + bounds.left + ' ' + y + 'H' + bounds.right + '"></path>' + text(bounds.left - 9,y + 5,value + suffix,'end');
  }).join('');
  return '<g class="plot-grid">' + horizontal + '</g><g>' +
    xTicks.map(([x,label]) => text(x,bounds.bottom + 21,label)).join('') +
    text((bounds.left + bounds.right) / 2,274,xLabel) + (yLabel ? text(bounds.left,16,yLabel,'start') : '') + '</g>';
}
function legend(labels) {
  return '<ul class="chart-legend">' + labels.map((label,index) =>
    '<li><i class="series-' + (index + 1) + '" aria-hidden="true"></i>' + h(label) + '</li>').join('') + '</ul>';
}
function table(headers, rows) {
  return '<details class="chart-table"><summary>View illustrative data<span aria-hidden="true"></span></summary><div class="chart-table-scroll">' +
    '<table><thead><tr>' + headers.map(cell => '<th scope="col">' + h(cell) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(([first, ...rest]) => '<tr><th scope="row">' + h(first) + '</th>' +
      rest.map(cell => '<td>' + h(cell) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></details>';
}

function scatter(model, id) {
  const x = value => bounds.left + value / 24 * plotWidth;
  const shape = [
    (cx,cy,css) => dot(cx,cy,6.5,css),
    (cx,cy,css) => rect(cx-6,cy-6,12,12,css),
    (cx,cy,css) => '<path class="' + css + '" d="M' + cx + ' ' + (cy-8) + 'l8 14h-16z"></path>'
  ];
  const points = model.series.flatMap(({points}, index) => points.map(([frequency,spend]) =>
    shape[index](x(frequency),ordinate(spend,100),'series-' + (index + 1)))).join('');
  const marks = [0,6,12,18,24].map(value => [x(value),value]);
  return chart(id,model.title,model.description,axes(100,25,marks,model.xLabel,model.yLabel) + points) +
    legend(model.series.map(({label}) => label)) + table(['Segment','Purchases per year','Annual spend'],
      model.series.flatMap(({label,points}) => points.map(pair => [label,...pair])));
}

function columns(model, view, id, cumulative = false) {
  const rows = view.values;
  const max = cumulative ? 100 : Math.ceil(Math.max(...rows.map(([,v]) => v)) / 20) * 20;
  const band = plotWidth / rows.length;
  const x = index => bounds.left + (index + .5) * band;
  let running = 0;
  const totals = rows.map(([,value]) => running += value);
  const bars = rows.map(([,value], index) => {
    const y = ordinate(value,max);
    return rect(x(index) - band * .28,y,band * .56,bounds.bottom - y,'series-1',.85) +
      text(x(index), y - 7, value + (cumulative ? '%' : ''));
  }).join('');
  const accumulation = totals.map((total,index) => [x(index),ordinate(total,max)]);
  const line = cumulative ?
    '<path class="chart-guide" d="M' + bounds.left + ' ' + ordinate(80,max) + 'H' + bounds.right + '"></path>' +
    path(accumulation,'series-2 chart-line') + accumulation.map(([cx,cy]) => dot(cx,cy,5,'series-2')).join('') : '';
  const labels = rows.map(([label],index) => [x(index),label]);
  return chart(id,view.label,model.description,
    axes(max,cumulative ? 25 : 20,labels,view.xLabel ?? 'Illustrative category',view.yLabel ?? 'Share of total',cumulative ? '%' : '') + bars + line) +
    (cumulative ? legend(['Category share','Cumulative share']) : '') +
    table(cumulative ? ['Category','Share (%)','Cumulative share (%)'] : ['Group',view.yLabel],
      cumulative ? rows.map((row,i) => [...row,totals[i]]) : rows);
}

function forecast(model, id) {
  const max = 100;
  const x = index => bounds.left + index / (model.periods.length - 1) * plotWidth;
  const position = (value,index) => [x(index),ordinate(value,max)];
  const start = model.actual.length;
  const forward = (value,index) => position(value,start+index);
  const intervals = model.high.map(forward).concat(model.low.map(forward).reverse());
  const actual = model.actual.map(position);
  const future = model.predicted.map(forward);
  const marks = model.periods.map((name,index) => [x(index),name]).filter((_,i) => i % 2 === 0 || i === model.periods.length - 1);
  const content = axes(max,25,marks,'Illustrative months','Sales (illustrative units)') +
    '<polygon class="series-2" opacity=".19" points="' + intervals.map(p => p.join(',')).join(' ') + '"></polygon>' +
    path(actual,'series-1 chart-line') + path([actual.at(-1),...future],'series-2 chart-line chart-dashed') +
    future.map(([cx,cy]) => dot(cx,cy,4,'series-2')).join('');
  return chart(id,model.title,model.description,content) + legend(['Historical','Forecast and uncertainty']) +
    table(['Month','Historical','Forecast','Lower','Upper'], model.periods.map((name,index) =>
      [name,model.actual[index] ?? '—',model.predicted[index-start] ?? '—',model.low[index-start] ?? '—',model.high[index-start] ?? '—']));
}

function matrix(model, id) {
  const left = 132, top = 49, width = 84, height = 45;
  const labels = model.columns.map((name,index) => text(left + width * (index+.5),33,name)).join('') +
    model.rows.map((name,index) => text(left-11,top+height*(index+.58),name,'end')).join('');
  const cells = model.values.flatMap((row,y) => row.map((value,x) => {
    const isCandidate = x === model.candidate[1] && y === model.candidate[0];
    const cx = left + width * x, cy = top + height * y;
    const bg = rect(cx,cy,width-5,height-5,isCandidate ? 'matrix-candidate' : 'series-1',isCandidate ? 1 : .11 + value * .072);
    return bg + text(cx+(width-5)/2,cy+25,isCandidate ? 'Candidate' : value);
  })).join('');
  const [row,column] = model.candidate;
  return chart(id,model.title,model.description,labels + cells,245) +
    '<p class="chart-note">The outline marks ' + h(model.columns[column]) + ' as a candidate for ' + h(model.rows[row]) + '.</p>' +
    table(['Customer',...model.columns],model.values.map((values,index) => [model.rows[index],...values]));
}

function sentiment(model, id) {
  const left = 102, top = 35, width = 469, height = 43;
  const bars = model.segments.flatMap(([name,...values], row) => {
    let used = 0;
    const y = top + height * row;
    return [text(left-10,y+20,name,'end'), ...values.map((value,index) => {
      const x = left + used * width / 100;
      const size = value * width / 100;
      used += value;
      return rect(x,y,size-2,29,'series-' + (index+1),.84) +
        '<text class="stacked-label" x="' + (x+size/2) + '" y="' + (y+20) + '" text-anchor="middle">' + value + '%</text>';
    })];
  }).join('');
  return chart(id,model.title,model.description,bars,172) +
    legend(model.labels) + table(['Customer group', ...model.labels.map(t => t + ' (%)')], model.segments);
}
function pathways(view) {
  return '<ol class="learning-path">' + view.nodes.map((name,index) => '<li><span>' +
    ['Completed','Suggested next','Follow-on'][index] + '</span><strong>' + h(name) + '</strong></li>').join('') +
    '</ol><p class="chart-note">' + h(view.reason) + '</p>';
}
const functions = {scatter,forecast,matrix,sentiment};
export function renderChart(model, id, {compact = false} = {}) {
  const subviews = model.views;
  const renderView = (view,index) => model.kind === 'pathways' ? pathways(view) :
    columns(model,view,id + '-' + index,model.kind === 'pareto');
  const body = subviews ? (compact ? renderView(subviews[0],0) :
    '<div class="chart-toggles" role="group" aria-label="' + h(model.title + ' views') + '">' +
    subviews.map((view,index) => '<button type="button" data-chart-toggle aria-pressed="' + (index === 0) +
      '" aria-controls="' + id + '-view-' + index + '">' + h(view.label) + '</button>').join('') + '</div>' +
    subviews.map((view,index) => '<div id="' + id + '-view-' + index + '" data-chart-view' + (index ? ' hidden' : '') + '>' +
      renderView(view,index) + '</div>').join('')) :
    functions[model.kind](model,id);
  return '<figure class="ml-chart' + (compact ? ' gallery-chart' : '') + '" data-chart><figcaption><h3>' + h(model.title) + '</h3>' +
    '<p class="synthetic-label">Illustrative data</p>' + (compact ? '' : '<p>' + h(model.description) + '</p>') + '</figcaption>' +
    body + '</figure>';
}
