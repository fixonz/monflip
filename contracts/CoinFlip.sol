// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract CoinFlip is ReentrancyGuard, Ownable, Pausable {
    uint256 public constant MAX_BET = 0.1 ether; // Max 0.1 MONAD per spin
    uint256 public totalGamesPlayed;
    uint256 public totalWon;
    uint256 public totalLost;

    struct Game {
        address player;
        uint256 betAmount;
        bool playerChoice; // true = heads, false = tails
        bool result; // true = heads, false = tails
        bool won;
        uint256 timestamp;
    }

    mapping(uint256 => Game) public games;
    mapping(address => uint256[]) public playerGames;

    event GamePlayed(
        uint256 indexed gameId,
        address indexed player,
        uint256 betAmount,
        bool playerChoice,
        bool result,
        bool won,
        uint256 payout
    );

    event ContractFunded(address indexed funder, uint256 amount);

    constructor() Ownable() {
        // Contract is deployed and owner is set
    }

    /**
     * @dev Play the coinflip game
     * @param choice true for heads, false for tails
     */
    function play(bool choice) external payable nonReentrant whenNotPaused {
        require(msg.value > 0, "Bet amount must be greater than 0");
        require(msg.value <= MAX_BET, "Bet amount exceeds maximum");
        
        // Ensure contract has enough balance to pay out
        require(address(this).balance >= msg.value * 2, "Contract has insufficient funds");

        // Generate pseudo-random result using blockhash and timestamp
        bool result = _generateRandomResult();

        bool won = (choice == result);
        uint256 payout = 0;

        if (won) {
            payout = msg.value * 2;
            totalWon++;
            (bool success, ) = payable(msg.sender).call{value: payout}("");
            require(success, "Payout failed");
        } else {
            totalLost++;
        }

        uint256 gameId = totalGamesPlayed;
        games[gameId] = Game({
            player: msg.sender,
            betAmount: msg.value,
            playerChoice: choice,
            result: result,
            won: won,
            timestamp: block.timestamp
        });

        playerGames[msg.sender].push(gameId);
        totalGamesPlayed++;

        emit GamePlayed(gameId, msg.sender, msg.value, choice, result, won, payout);
    }

    /**
     * @dev Generate pseudo-random result
     * Note: This is not cryptographically secure but sufficient for testnet
     */
    function _generateRandomResult() private view returns (bool) {
        uint256 randomHash = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    block.prevrandao,
                    msg.sender,
                    totalGamesPlayed
                )
            )
        );
        return randomHash % 2 == 0;
    }

    /**
     * @dev Get player's game history
     */
    function getPlayerGames(address player) external view returns (uint256[] memory) {
        return playerGames[player];
    }

    /**
     * @dev Get game details
     */
    function getGame(uint256 gameId) external view returns (Game memory) {
        return games[gameId];
    }

    /**
     * @dev Get recent games (last N games)
     */
    function getRecentGames(uint256 count) external view returns (Game[] memory) {
        uint256 startIndex = totalGamesPlayed > count ? totalGamesPlayed - count : 0;
        uint256 resultCount = totalGamesPlayed - startIndex;
        
        Game[] memory recentGames = new Game[](resultCount);
        
        for (uint256 i = 0; i < resultCount; i++) {
            recentGames[i] = games[startIndex + i];
        }
        
        return recentGames;
    }

    /**
     * @dev Fund the contract (for the house)
     */
    function fundContract() external payable {
        require(msg.value > 0, "Must send funds");
        emit ContractFunded(msg.sender, msg.value);
    }

    /**
     * @dev Owner can withdraw funds
     */
    function withdraw(uint256 amount) external onlyOwner {
        require(amount <= address(this).balance, "Insufficient contract balance");
        (bool success, ) = payable(owner()).call{value: amount}("");
        require(success, "Withdrawal failed");
    }

    /**
     * @dev Pause the contract in case of emergency
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Get contract balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Receive function to accept MONAD
     */
    receive() external payable {
        emit ContractFunded(msg.sender, msg.value);
    }
}

