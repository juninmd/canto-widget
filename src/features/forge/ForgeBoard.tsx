import { useEffect, useMemo } from "react";
import { api, type ForgeItem } from "../../lib/api";
import { freshness } from "./forge";
import type { ForgeListsState } from "./useForgeLists";
import { useMentions } from "./useMentions";
import type { CiMap, ConflictMap, ReviewMap } from "./forgeChecks";
import { attentionCount } from "./forgeAttention";
import { effectiveFocus, type SummaryFocus } from "./forgeFocus";
import { useForgeCommenters } from "./useForgeCommenters";
import { useRepos } from "./useRepos";
import { t } from "../../i18n";
import ForgeAttentionPanel from "./ForgeAttentionPanel";
import ForgeFeed from "./ForgeFeed";
import ForgeHeader from "./ForgeHeader";
import ForgeSearch from "./ForgeSearch";
import ForgeToolbar from "./ForgeToolbar";
import MentionsList from "./MentionsList";
import { buildBoardModel } from "./forgeBoardModel";
import { useForgeBoardState } from "./useForgeBoardState";
import { useMentionsBadge } from "./useMentionsBadge";
import ReposList from "./ReposList";
import SubTabs from "../../components/SubTabs";
import type { Forge } from "./forge";

type Props = { forge: Forge; login: string; host?: string; lists: ForgeListsState; ci?: CiMap; conflicts?: ConflictMap; reviews?: ReviewMap; onDisconnect: () => void };

/** Connected forge: header, subtabs, one attention block, one toolbar and the lists or commenters catalog. */
export default function ForgeBoard({ forge, login, host, lists: gh, ci, conflicts, reviews, onDisconnect }: Props) {
  const { lists } = gh;
  const fresh = lists ? freshness(lists) : null;
  const state = useForgeBoardState(gh.filter.text);
  const { sub, setSub, view, setView, pressed, setPressed, hideDrafts, toggleHideDrafts, attention, setAttention, peeked, setPeeked, layout, setLayout, searching, setSearching, text, setText, pins, togglePin, stats, setStats } = state;
  const focus = effectiveFocus(pressed, ci);
  const mentions = useMentions(forge);
  const { load: loadMentions, loaded } = mentions;
  const known = useMentionsBadge();
  const onMentions = sub === "mentions";
  const onRepos = sub === "repos";
  const repos = useRepos(forge, onRepos, stats);
  const commenters = useForgeCommenters(forge, lists, view === "commenters");

  useEffect(() => {
    if (onMentions && !loaded) void loadMentions();
  }, [onMentions, loaded, loadMentions]);

  const unread = mentions.reply?.unread ?? known;
  const busy = onRepos ? repos.loading : onMentions ? mentions.loading : gh.loading;
  const refresh = () => (onRepos ? repos.refresh() : void (onMentions ? loadMentions(true) : gh.load(gh.filter, true, true)));
  const signals = { ci, conflicts, reviews };
  const stuck = lists ? attentionCount(lists, new Date(), signals) : 0;
  const attending = attention && stuck > 0;

  const model = useMemo(
    () =>
      buildBoardModel({
        forge, lists, filter: gh.filter, sub, layout, focus, attending, pins, ci, conflicts, reviews,
      }),
    [forge, lists, gh.filter, sub, layout, focus, attending, pins, ci, conflicts, reviews],
  );

  const applyFilter = (patch: Partial<typeof gh.filter>) => void gh.load({ ...gh.filter, text: text.trim(), ...patch }, false);
  const pickKind = (kind: typeof gh.filter.kind) => {
    if (kind !== "all") setSub(kind === "issue" ? "issues" : "lists");
    void gh.load({ ...gh.filter, text: text.trim(), kind }, false);
  };
  const pickFocus = (f: SummaryFocus | null) => {
    setPressed(f);
    if (f) setSub(f === "issues" ? "issues" : "lists");
  };
  const openNext = () => {
    if (!model.next) return;
    if (model.next.item.is_pr) setPeeked(model.next.item);
    else void api.openLink(model.next.item.url);
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col gap-2">
      <ForgeHeader
        login={login}
        host={host}
        cached={!onMentions && !onRepos && !!gh.error && !!lists}
        fetchedAt={onRepos ? repos.fetchedAt : onMentions ? null : (fresh?.fetchedAt ?? null)}
        busy={busy}
        onRefresh={refresh}
        onDisconnect={onDisconnect}
      />
      <SubTabs
        label={t("forge.sub.label")}
        value={sub}
        onChange={setSub}
        tabs={[
          { key: "lists", label: forge === "gitlab" ? "MRs" : "PRs" },
          { key: "issues", label: t("forge.kind.issues") },
          { key: "mentions", label: unread > 0 ? t("forge.sub.mentionsCount", { n: unread }) : t("forge.sub.mentions") },
          { key: "repos", label: t("forge.sub.repos") },
        ]}
      />
      {onRepos ? (
        <ReposList forge={forge} repos={repos} stats={stats} onStats={setStats} />
      ) : onMentions ? (
        <MentionsList forge={forge} mentions={mentions} />
      ) : (
        <>
          {lists && (
            <ForgeAttentionPanel
              forge={forge}
              lists={lists}
              ci={ci}
              focus={focus}
              onFocus={pickFocus}
              need={stuck}
              next={model.next}
              onNext={openNext}
            />
          )}
          <ForgeToolbar
            forge={forge}
            filter={gh.filter}
            text={text}
            onText={setText}
            onApply={applyFilter}
            onKind={pickKind}
            layout={layout}
            onLayout={setLayout}
            hideDrafts={hideDrafts}
            onHideDrafts={toggleHideDrafts}
            attention={attention}
            onAttention={() => setAttention(!attention)}
            stuck={stuck}
            view={view}
            onView={setView}
            commenters={commenters.count}
          />
          <ForgeFeed
            forge={forge}
            login={login}
            lists={lists}
            model={model}
            filter={gh.filter}
            focus={focus}
            attending={attending}
            hideDrafts={hideDrafts}
            loading={gh.loading}
            loadingMore={gh.loadingMore}
            error={gh.error}
            limitedUntil={fresh?.limitedUntil}
            ci={ci}
            conflicts={conflicts}
            reviews={reviews}
            pins={pins}
            onPin={togglePin}
            onPeek={setPeeked}
            onMore={(key) => void gh.more(key)}
            onRetry={() => void gh.load(gh.filter, true, true)}
            view={view}
            commenters={commenters}
            peeked={peeked}
            onClosePeek={() => setPeeked(null)}
          />
        </>
      )}
      {searching && (
        <ForgeSearch
          items={model.allItems}
          onClose={() => setSearching(false)}
          onPick={(it: ForgeItem) => {
            setSearching(false);
            if (it.is_pr) setPeeked(it);
            else void api.openLink(it.url);
          }}
        />
      )}
    </div>
  );
}
