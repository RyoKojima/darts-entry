'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';

export default function DartsTournamentForm() {
  const [storeInfo, setStoreInfo] = useState({
    storeName: '',
    manager: '',
    phone: ''
  });

  const [teams, setTeams] = useState([
    {
      id: 1,
      player1: { name: '', gender: '', rating: '', hasSingles: false },
      player2: { name: '', gender: '', rating: '', hasSingles: false },
      teamRating: ''
    }
  ]);

  const addTeam = () => {
    if (teams.length < 5) {
      setTeams([
        ...teams,
        {
          id: teams.length + 1,
          player1: { name: '', gender: '', rating: '', hasSingles: false },
          player2: { name: '', gender: '', rating: '', hasSingles: false },
          teamRating: ''
        }
      ]);
    }
  };

  const removeTeam = (id) => {
    if (teams.length > 1) {
      setTeams(teams.filter((team) => team.id !== id));
    }
  };

  const updateStoreInfo = (field, value) => {
    setStoreInfo({ ...storeInfo, [field]: value });
  };

  const updateTeam = (teamId, field, value) => {
    setTeams(
      teams.map((team) =>
        team.id === teamId ? { ...team, [field]: value } : team
      )
    );
  };

  const updatePlayer = (teamId, playerNum, field, value) => {
    setTeams(
      teams.map((team) => {
        if (team.id === teamId) {
          return {
            ...team,
            [playerNum]: { ...team[playerNum], [field]: value }
          };
        }
        return team;
      })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ storeInfo, teams })
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 && data.type === 'duplicate') {
          alert(`重複エントリーエラー:\n${data.message}`);
        } else {
          alert(`送信に失敗しました: ${data.message || '不明なエラー'}`);
        }
        return;
      }

      alert('エントリーを送信しました');

      // 必要ならリセット
      // setStoreInfo({ storeName: '', manager: '', phone: '' });
      // setTeams([
      //   {
      //     id: 1,
      //     player1: { name: '', gender: '', rating: '', hasSingles: false },
      //     player2: { name: '', gender: '', rating: '', hasSingles: false },
      //     teamRating: ''
      //   }
      // ]);
    } catch (err) {
      console.error(err);
      alert('ネットワークエラーが発生しました。時間をおいて再度お試しください。');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 pb-20">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 text-white">
            <h1 className="text-2xl font-bold text-center">ダーツ大会</h1>
            <p className="text-center text-red-100 text-sm mt-1">
              エントリーフォーム
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Store Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-800 border-b-2 border-red-600 pb-2">
                店舗情報
              </h2>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  店舗名 <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={storeInfo.storeName}
                  onChange={(e) => updateStoreInfo('storeName', e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none transition"
                  placeholder="例：ダーツバーTARGET"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  店舗責任者 <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={storeInfo.manager}
                  onChange={(e) => updateStoreInfo('manager', e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none transition"
                  placeholder="例：山田太郎"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  店舗電話番号 <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={storeInfo.phone}
                  onChange={(e) => updateStoreInfo('phone', e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none transition"
                  placeholder="例：03-1234-5678"
                />
              </div>
            </div>

            {/* Teams Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800 border-b-2 border-red-600 pb-2 flex-1">
                  ダブルス登録 ({teams.length}/5組)
                </h2>
              </div>

              {teams.map((team, index) => (
                <div
                  key={team.id}
                  className="bg-gray-50 rounded-xl p-5 space-y-4 relative border-2 border-gray-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-red-600" />
                      <h3 className="font-bold text-gray-800">
                        チーム {index + 1}
                      </h3>
                    </div>
                    {teams.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTeam(team.id)}
                        className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Player 1 */}
                  <div className="bg-white rounded-lg p-4 space-y-3">
                    <p className="text-sm font-semibold text-gray-600">
                      プレイヤー1
                    </p>

                    <input
                      type="text"
                      required
                      value={team.player1.name}
                      onChange={(e) =>
                        updatePlayer(team.id, 'player1', 'name', e.target.value)
                      }
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                      placeholder="名前"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        required
                        value={team.player1.gender}
                        onChange={(e) =>
                          updatePlayer(
                            team.id,
                            'player1',
                            'gender',
                            e.target.value
                          )
                        }
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                      >
                        <option value="">性別</option>
                        <option value="male">男性</option>
                        <option value="female">女性</option>
                      </select>

                      <input
                        type="text"
                        required
                        value={team.player1.rating}
                        onChange={(e) =>
                          updatePlayer(
                            team.id,
                            'player1',
                            'rating',
                            e.target.value
                          )
                        }
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                        placeholder="レーティング"
                      />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={team.player1.hasSingles}
                        onChange={(e) =>
                          updatePlayer(
                            team.id,
                            'player1',
                            'hasSingles',
                            e.target.checked
                          )
                        }
                        className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">
                        シングルス参加
                      </span>
                    </label>
                  </div>

                  {/* Player 2 */}
                  <div className="bg-white rounded-lg p-4 space-y-3">
                    <p className="text-sm font-semibold text-gray-600">
                      プレイヤー2
                    </p>

                    <input
                      type="text"
                      required
                      value={team.player2.name}
                      onChange={(e) =>
                        updatePlayer(team.id, 'player2', 'name', e.target.value)
                      }
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                      placeholder="名前"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        required
                        value={team.player2.gender}
                        onChange={(e) =>
                          updatePlayer(
                            team.id,
                            'player2',
                            'gender',
                            e.target.value
                          )
                        }
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                      >
                        <option value="">性別</option>
                        <option value="male">男性</option>
                        <option value="female">女性</option>
                      </select>

                      <input
                        type="text"
                        required
                        value={team.player2.rating}
                        onChange={(e) =>
                          updatePlayer(
                            team.id,
                            'player2',
                            'rating',
                            e.target.value
                          )
                        }
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                        placeholder="レーティング"
                      />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={team.player2.hasSingles}
                        onChange={(e) =>
                          updatePlayer(
                            team.id,
                            'player2',
                            'hasSingles',
                            e.target.checked
                          )
                        }
                        className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">
                        シングルス参加
                      </span>
                    </label>
                  </div>

                  {/* Team Rating */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      チームレーティング <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={team.teamRating}
                      onChange={(e) =>
                        updateTeam(team.id, 'teamRating', e.target.value)
                      }
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-red-600 focus:outline-none"
                      placeholder="チームレーティングを入力"
                    />
                  </div>
                </div>
              ))}

              {teams.length < 5 && (
                <button
                  type="button"
                  onClick={addTeam}
                  className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-red-600 hover:text-red-600 hover:bg-red-50 transition flex items-center justify-center gap-2 font-semibold"
                >
                  <Plus className="w-5 h-5" />
                  チームを追加
                </button>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 rounded-xl font-bold text-lg hover:from-red-700 hover:to-red-800 transition shadow-lg"
            >
              エントリーを送信
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}