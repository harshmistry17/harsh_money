"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import { Plus, X, ExternalLink, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Game {
  id: string;
  game_name: string;
  game_link: string;
  game_website: string | null;
  game_thumbnail: string | null;
  display_order: number;
}

export default function PortfolioGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [gameName, setGameName] = useState("");
  const [gameLink, setGameLink] = useState("");
  const [gameWebsite, setGameWebsite] = useState("");
  const [gameThumbnail, setGameThumbnail] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchGames();
    }
  }, []);

  const fetchGames = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_portfolio_games")
      .select("*")
      .eq("user_id", user.id)
      .order("display_order", { ascending: true });

    if (data) {
      setGames(data);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setMessage({ type: "error", text: "Please select an image file" });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: "error", text: "File size must be less than 5MB" });
        return;
      }
      setSelectedFile(file);
      setMessage(null);
    }
  };

  const handleUploadThumbnail = async () => {
    if (!selectedFile || !user) return;

    setUploadingImage(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("userId", user.id);

      if (gameThumbnail) {
        const oldFileName = gameThumbnail.split("/").pop();
        if (oldFileName) {
          formData.append("oldFileName", oldFileName);
        }
      }

      const response = await fetch("/api/upload-game-thumbnail", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to upload");
      }

      const { publicUrl } = await response.json();

      setGameThumbnail(publicUrl);
      setSelectedFile(null);
      setMessage({ type: "success", text: "Thumbnail uploaded!" });
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to upload" });
    } finally {
      setUploadingImage(false);
    }
  };

  const resetForm = () => {
    setGameName("");
    setGameLink("");
    setGameWebsite("");
    setGameThumbnail("");
    setSelectedFile(null);
    setEditingGame(null);
  };

  const handleOpenDialog = (game?: Game) => {
    if (game) {
      setEditingGame(game);
      setGameName(game.game_name);
      setGameLink(game.game_link);
      setGameWebsite(game.game_website || "");
      setGameThumbnail(game.game_thumbnail || "");
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSaveGame = async () => {
    if (!user || !gameName || !gameLink) return;

    setLoading(true);
    setMessage(null);

    try {
      const gameData = {
        game_name: gameName,
        game_link: gameLink,
        game_website: gameWebsite || null,
        game_thumbnail: gameThumbnail || null,
      };

      if (editingGame) {
        const { error } = await supabase
          .from("m_portfolio_games")
          .update(gameData)
          .eq("id", editingGame.id)
          .eq("user_id", user.id);

        if (error) throw error;
        setMessage({ type: "success", text: "Game updated!" });
      } else {
        const { error } = await supabase
          .from("m_portfolio_games")
          .insert({
            ...gameData,
            user_id: user.id,
            display_order: games.length,
          });

        if (error) throw error;
        setMessage({ type: "success", text: "Game added!" });
      }

      resetForm();
      setIsDialogOpen(false);
      fetchGames();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to save" });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveGame = async (id: string) => {
    if (!user) return;
    if (!confirm("Remove this game?")) return;

    try {
      const { error } = await supabase
        .from("m_portfolio_games")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      setMessage({ type: "success", text: "Game removed!" });
      fetchGames();
    } catch (error: unknown) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to remove" });
    }
  };

  return (
    <Card className="h-fit sticky top-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm uppercase">Games</CardTitle>
          <Button size="sm" variant="secondary" className="uppercase text-xs" onClick={() => handleOpenDialog()}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {message && (
          <div className={`mb-4 p-2 rounded text-xs ${message.type === "success" ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
            {message.text}
          </div>
        )}

        <div className="space-y-3">
          {games.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">No games added yet</p>
          ) : (
            games.map((game, index) => (
              <div
                key={game.id}
                className="relative group bg-accent rounded-lg overflow-hidden"
                style={{
                  transform: `translateY(${index * 4}px)`,
                  zIndex: games.length - index,
                }}
              >
                {game.game_thumbnail && (
                  <div className="relative w-full h-32">
                    <img src={game.game_thumbnail} alt={game.game_name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-3 space-y-2">
                  <h4 className="font-medium text-sm">{game.game_name}</h4>
                  <div className="flex flex-wrap gap-2">
                    <a href={game.game_link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" />
                      Play
                    </a>
                    {game.game_website && (
                      <a href={game.game_website} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" />
                        Website
                      </a>
                    )}
                  </div>
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenDialog(game)} className="bg-blue-500 text-white rounded-full p-1">
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button onClick={() => handleRemoveGame(game.id)} className="bg-red-500 text-white rounded-full p-1">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="uppercase">{editingGame ? "Edit Game" : "Add Game"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="uppercase text-xs">Game Name</Label>
              <Input value={gameName} onChange={(e) => setGameName(e.target.value)} placeholder="My Awesome Game" required />
            </div>

            <div>
              <Label className="uppercase text-xs">Game Link</Label>
              <Input type="url" value={gameLink} onChange={(e) => setGameLink(e.target.value)} placeholder="https://play.mygame.com" required />
            </div>

            <div>
              <Label className="uppercase text-xs">Game Website (Optional)</Label>
              <Input type="url" value={gameWebsite} onChange={(e) => setGameWebsite(e.target.value)} placeholder="https://mygame.com" />
            </div>

            <div>
              <Label className="uppercase text-xs">Game Thumbnail</Label>
              {gameThumbnail && (
                <div className="mb-2">
                  <img src={gameThumbnail} alt="Thumbnail preview" className="w-full h-32 object-cover rounded" />
                </div>
              )}
              <div className="flex gap-2">
                <Input type="file" accept="image/*" onChange={handleFileSelect} className="flex-1" />
                <Button type="button" onClick={handleUploadThumbnail} disabled={!selectedFile || uploadingImage} variant="secondary" className="uppercase text-xs">
                  {uploadingImage ? "..." : "Upload"}
                </Button>
              </div>
              {selectedFile && <p className="text-xs text-muted-foreground mt-1">{selectedFile.name}</p>}
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSaveGame} className="flex-1 uppercase text-xs" disabled={!gameName || !gameLink || loading}>
                {loading ? (editingGame ? "Updating..." : "Adding...") : (editingGame ? "Update Game" : "Add Game")}
              </Button>
              <Button variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }} className="uppercase text-xs">
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
