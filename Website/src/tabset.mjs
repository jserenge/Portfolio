
import {escapeHtml as h} from './markup.mjs';

export function renderTabset(id, label, stages, renderPanel) {
  const groups = [...new Set(stages.map(stage => stage.group).filter(Boolean))];
  return '<div class="lifecycle tabset" data-tabset><div class="stage-tabs" role="tablist" aria-label="' + h(label) + '">' +
    stages.map(({name, group}, index) =>
      '<button type="button" role="tab" id="' + id + '-tab-' + index + '" aria-controls="' + id + '-panel-' + index +
      '" aria-selected="' + (index === 0) + '" tabindex="' + (index === 0 ? 0 : -1) + '"' +
      (group ? ' data-phase="' + (groups.indexOf(group) + 1) + '"' : '') + '><small>' +
      String(index + 1).padStart(2, '0') + '</small>' + h(name) + '</button>').join('') +
    '</div>' + stages.map((stage, index) => '<section class="stage-panel" role="tabpanel" id="' + id + '-panel-' + index +
      '" aria-labelledby="' + id + '-tab-' + index + '" tabindex="0"' + (index ? ' hidden' : '') + '>' +
      renderPanel(stage, index) + '</section>').join('') + '</div>';
}
