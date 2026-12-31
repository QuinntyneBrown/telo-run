import { IssueRow } from './issue-row.component.mjs';

export class IssuesViewerPage {
  constructor(page, url) {
    this.page = page;
    this.url = url;
    this.rail = page.getByRole('complementary', { name: 'Issues' });
    this.list = this.rail.getByRole('list');
    this.rows = this.list.getByRole('button');
    this.search = this.rail.getByRole('searchbox', { name: 'Search issues' });
    this.hideEpics = this.rail.getByRole('checkbox', { name: 'Hide epics' });
    this.totals = this.rail.locator('#stats');
    this.completion = this.rail.getByRole('progressbar', { name: 'Slice completion' });
    this.main = page.getByRole('main');
    this.path = this.main.locator('#doc-path');
    this.document = this.main.locator('#viewer');
    this.backButton = this.main.getByRole('button', { name: 'Back to issue' });
    this.folderInput = this.main.locator('#folder-input');
    this.themeToggle = page.getByRole('button', { name: /Switch to (light|dark) theme/ });
  }

  goto(hash = '') {
    return this.page.goto(this.url + hash);
  }

  reload() {
    return this.page.reload();
  }

  row(name) {
    return new IssueRow(this.list, name);
  }

  heading(name) {
    return this.document.getByRole('heading', { name, exact: true });
  }

  link(name) {
    return this.document.getByRole('link', { name });
  }

  /** The list item in the open document that holds a link to another issue. */
  linkedIssue(name) {
    return this.document.getByRole('listitem').filter({ has: this.page.getByRole('link', { name }) });
  }

  filterBy(status) {
    return this.rail.getByRole('button', { name: status, exact: true }).click();
  }

  showRaw() {
    return this.main.getByRole('button', { name: 'Raw' }).click();
  }

  chooseFolder(folder) {
    return this.folderInput.setInputFiles(folder);
  }
}
